"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { AttributionControl, CircleMarker, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap } from "react-leaflet";
import { useEffect } from "react";
import type { CatchBasin } from "@/lib/types";

type Point = { lat: number; lng: number };

// Catch basin: a creek-blue square (DESIGN.md, Screens > Map).
const basinIcon = L.divIcon({
  className: "",
  html: '<span style="display:block;width:16px;height:16px;background:#0071E3;border:2px solid #fff;border-radius:3px;box-shadow:0 2px 8px rgb(31 35 40 / 0.18)"></span>',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

function FitBoth({ you, basin }: { you: Point; basin: CatchBasin | null }) {
  const map = useMap();
  useEffect(() => {
    if (basin) {
      map.fitBounds(L.latLngBounds([you, basin]).pad(0.6), { maxZoom: 18 });
    } else {
      map.setView(you, 16);
    }
  }, [map, you, basin]);
  return null;
}

/** Loaded only in the browser (Leaflet needs window). */
export default function LeafletMap({ you, basin }: { you: Point; basin: CatchBasin | null }) {
  return (
    <MapContainer center={you} zoom={16} zoomControl={false} className="absolute inset-0" attributionControl={false}>
      {/* Top right, so the bottom sheet never covers the OpenStreetMap credit. */}
      <AttributionControl position="topright" />
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {basin && (
        <Polyline
          positions={[you, basin]}
          pathOptions={{ color: "#0071E3", weight: 2.5, dashArray: "5 6", lineCap: "round" }}
        />
      )}
      <CircleMarker
        center={you}
        radius={9}
        pathOptions={{ color: "#FFFFFF", weight: 3, fillColor: "#16222E", fillOpacity: 1 }}
      >
        <Tooltip permanent direction="left" offset={[-10, 0]} className="map-label">
          You
        </Tooltip>
      </CircleMarker>
      {basin && (
        <Marker position={basin} icon={basinIcon} keyboard={false}>
          <Tooltip permanent direction="right" offset={[10, 0]} className="map-label">
            Storm drain
          </Tooltip>
        </Marker>
      )}
      <FitBoth you={you} basin={basin} />
    </MapContainer>
  );
}
