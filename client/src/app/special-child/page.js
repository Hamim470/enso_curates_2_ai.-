import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Special Child — Enso Curates" };

export default function SpecialChildPage() {
  return (
    <CollectionCatalogView
      slug="special-child"
      title="Special Child"
      titleBn="বিশেষ চাহিদা"
      description="Thoughtfully selected supportive essentials for children with special needs."
      breadcrumbs={[{ label: "Special Child" }]}
    />
  );
}
