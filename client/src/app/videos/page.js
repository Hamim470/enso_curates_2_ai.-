import { Suspense } from "react";
import VideoGalleryView from "@/components/VideoGalleryView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Videos — Enso Curates",
  description:
    "Product demonstrations, reviews, tutorials, showcases, and short-form vertical YouTube clips.",
};

export default function VideosPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Videos..." />}>
      <VideoGalleryView />
    </Suspense>
  );
}
