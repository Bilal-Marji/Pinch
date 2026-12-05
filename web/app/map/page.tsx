import type { Metadata } from "next";
import { MapScreen } from "@/components/map-screen";

export const metadata: Metadata = { title: "Where it goes · Pinch" };

export default function MapPage() {
  return <MapScreen />;
}
