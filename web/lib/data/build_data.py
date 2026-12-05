"""Downloads the map data bundled with Pinch and writes it as compact JSON.

Run from this folder:  python3 build_data.py
Add an output folder to write somewhere else:  python3 build_data.py /tmp/check

Sources, both on the Town of Oakville's public map server (no key needed):
  PGIS_BULK/STM_CatchBasin   storm drain catch basins (Town of Oakville)
  Hosted/CH_Watersheds       watershed areas (Conservation Halton)
"""

import json
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

SERVER = "https://maps.oakville.ca/oakgis/rest/services/"
PAGE = 2000  # the server returns at most this many rows per request


def get(layer, **params):
    params.setdefault("f", "json")
    url = SERVER + layer + "/FeatureServer/0/query?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": "pinch-hackathon-project"})
    last_error = None
    for _ in range(3):
        try:
            with urllib.request.urlopen(request, timeout=60) as response:
                data = json.load(response)
            if "error" in data:
                raise RuntimeError(data["error"])
            return data
        except Exception as error:  # network blips are common on event wifi
            last_error = error
            time.sleep(2)
    raise last_error


def all_rows(layer, fields):
    rows, offset = [], 0
    while True:
        page = get(layer, where="1=1", outFields=fields, outSR=4326, geometryPrecision=6,
                   orderByFields="OBJECTID", resultOffset=offset, resultRecordCount=PAGE)
        features = page.get("features", [])
        rows += features
        offset += len(features)
        if len(features) < PAGE and not page.get("exceededTransferLimit"):
            return rows
        if not features:
            return rows


def catch_basins():
    """In-service catch basins as one flat list: [lon, lat, lon, lat, ...]."""
    flat = []
    for row in all_rows("PGIS_BULK/STM_CatchBasin", "OBJECTID,LIFECYCLESTATUS"):
        point = row.get("geometry")
        if row["attributes"].get("LIFECYCLESTATUS") == "INSRV" and point and point.get("x") is not None:
            flat += [round(point["x"], 6), round(point["y"], 6)]
    return flat


def watersheds():
    """Watershed areas with their names. Each ring is a flat list: [lon, lat, ...]."""
    data = get("Hosted/CH_Watersheds", where="1=1", outFields="watershed_,hectares", outSR=4326,
               geometryPrecision=5, maxAllowableOffset=0.00005)
    areas = []
    for row in data["features"]:
        rings = [[c for point in ring for c in (round(point[0], 5), round(point[1], 5))]
                 for ring in row["geometry"]["rings"]]
        areas.append({"name": row["attributes"]["watershed_"],
                      "hectares": round(row["attributes"]["hectares"]),
                      "rings": rings})
    return areas


def main():
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).parent
    out.mkdir(parents=True, exist_ok=True)

    drains = catch_basins()
    (out / "drains.json").write_text(json.dumps(drains, separators=(",", ":")))
    print(f"drains.json: {len(drains) // 2} catch basins in service")

    areas = watersheds()
    (out / "watersheds.json").write_text(json.dumps(areas, separators=(",", ":")))
    print(f"watersheds.json: {len(areas)} watershed areas")


if __name__ == "__main__":
    main()
