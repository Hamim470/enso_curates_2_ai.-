import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Lifestyle — Enso Curates" };

export default function LifestylePage() {
  return (
    <CollectionCatalogView
      slug="lifestyle"
      title="Lifestyle"
      titleBn="লাইফস্টাইল"
      description="Calm everyday home and outing essentials for growing families."
      breadcrumbs={[{ label: "Products", href: "/products" }, { label: "Lifestyle" }]}
    />
  );
}
