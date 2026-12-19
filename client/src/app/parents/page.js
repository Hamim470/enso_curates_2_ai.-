import { Suspense } from "react";
import ParentsHubView from "@/components/ParentsHubView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Parents — Enso Curates",
  description:
    "Parenting tips, newborn care, baby care, child development, learning activities, and buying guides.",
};

export default function ParentsPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Parents hub..." />}>
      <ParentsHubView />
    </Suspense>
  );
}
