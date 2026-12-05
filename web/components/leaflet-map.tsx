"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { useEffect } from "react";
import type { CatchBasin } from "@/lib/types";

type Point = { lat: number; lng: number };

// Catch basin: a creek-blue square (DESIGN.md, Screens > Map).
const basinIcon = L.divIcon({
  className: "",
  html: '<span style="display:block;width:16px;height:16px;background:var(--primary);border:2px solid #fff;box-shadow:0 2px 8px rgb(31 35 40 / 0.18)"></span>',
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
    <MapContainer center={you} zoom={16} zoomControl={false} className="absolute inset-0" attributionControl>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <CircleMarker
        center={you}
        radius={9}
        pathOptions={{ color: "#FFFFFF", weight: 3, fillColor: "#1F2328", fillOpacity: 1 }}
      />
      {basin && <Marker position={basin} icon={basinIcon} keyboard={false} />}
      <FitBoth you={you} basin={basin} />
    </MapContainer>
  );
}
