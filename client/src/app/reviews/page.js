import { Suspense } from "react";
import ReviewsView from "@/components/ReviewsView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Reviews — Enso Curates",
  description:
    "Approved customer reviews with verified-purchase badges derived strictly from qualifying non-demo orders.",
};

export default function ReviewsPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Reviews..." />}>
      <ReviewsView />
    </Suspense>
  );
}
