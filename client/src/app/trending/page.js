import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Trending — Enso Curates" };

export default function TrendingPage() {
  return (
    <CollectionCatalogView
      slug="trending"
      title="Trending"
      titleBn="ট্রেন্ডিং"
      description="Popular curated essentials across infant, baby, and children's care."
      breadcrumbs={[{ label: "Trending" }]}
    />
  );
}
