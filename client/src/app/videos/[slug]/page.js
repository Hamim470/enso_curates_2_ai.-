import { Suspense } from "react";
import VideoDetailView from "@/components/VideoDetailView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Video — Enso Curates",
  description: "Watch Enso Curates product demonstrations, tutorials, and family guides.",
};

async function VideoLoader({ params }) {
  const { slug } = await params;
  return <VideoDetailView slug={slug} />;
}

export default function VideoDetailPage({ params }) {
  return (
    <Suspense fallback={<LoadingState label="Loading video..." />}>
      <VideoLoader params={params} />
    </Suspense>
  );
}
