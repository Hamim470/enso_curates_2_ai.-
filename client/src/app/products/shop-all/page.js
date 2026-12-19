import { Suspense } from "react";
import ShopAllView from "@/components/ShopAllView";
import { LoadingState } from "@/components/StatePanels";

export const metadata = {
  title: "Shop All — Enso Curates",
  description: "Search, filter, and sort published infant, baby, and children’s products in BDT.",
};

export default function ShopAllPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading Shop All..." />}>
      <ShopAllView />
    </Suspense>
  );
}
