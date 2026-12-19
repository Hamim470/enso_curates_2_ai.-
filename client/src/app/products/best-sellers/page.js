import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Best Sellers — Enso Curates" };

export default function BestSellersPage() {
  return (
    <CollectionCatalogView
      mode="best-sellers"
      title="Best Sellers"
      titleBn="সর্বাধিক বিক্রিত"
      description="Ranked from qualifying non-demo Paid or Delivered orders when available; otherwise labeled curated."
      breadcrumbs={[{ label: "Products", href: "/products" }, { label: "Best Sellers" }]}
    />
  );
}
