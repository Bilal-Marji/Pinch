import type { Metadata } from "next";
import { PlanScreen } from "@/components/plan-screen";

export const metadata: Metadata = { title: "How much should I use? · Pinch" };

export default function PlanPage() {
  return <PlanScreen />;
}
