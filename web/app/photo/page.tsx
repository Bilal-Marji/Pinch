import type { Metadata } from "next";
import { PhotoScreen } from "@/components/photo-screen";

export const metadata: Metadata = { title: "Take a photo · Pinch" };

export default function PhotoPage() {
  return <PhotoScreen />;
}
