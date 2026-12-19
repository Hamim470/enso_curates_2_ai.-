import { Suspense } from "react";
import ProductDetailView from "@/components/ProductDetailView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Product Details — Enso Curates",
  description: "View product details, pricing in BDT, availability, and order options.",
};

async function ProductDetailLoader({ params }) {
  const { slug } = await params;
  return <ProductDetailView slug={slug} />;
}

export default function ProductDetailPage({ params }) {
  return (
    <Suspense fallback={<LoadingState label="Loading product details..." />}>
      <ProductDetailLoader params={params} />
    </Suspense>
  );
}
