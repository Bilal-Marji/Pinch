import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultScreen } from "@/components/result-screen";

export const metadata: Metadata = { title: "Your result · Pinch" };

// Suspense is needed because the screen reads ?demo= from the URL.
export default function ResultPage() {
  return (
    <Suspense>
      <ResultScreen />
    </Suspense>
  );
}
