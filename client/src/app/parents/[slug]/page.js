import { Suspense } from "react";
import ArticleDetailView from "@/components/ArticleDetailView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Parenting Guide — Enso Curates",
  description: "Read parenting tips, care guides, and family resources from Enso Curates.",
};

async function ArticleLoader({ params }) {
  const { slug } = await params;
  return <ArticleDetailView slug={slug} />;
}

export default function ArticleDetailPage({ params }) {
  return (
    <Suspense fallback={<LoadingState label="Loading article..." />}>
      <ArticleLoader params={params} />
    </Suspense>
  );
}
