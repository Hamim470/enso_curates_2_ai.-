import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Infant — Enso Curates" };

export default function InfantPage() {
  return (
    <CollectionCatalogView
      slug="infant"
      title="Infant"
      titleBn="নবজাতক"
      description="Carefully reviewed essentials designed for newborns and early months."
      breadcrumbs={[{ label: "Infant" }]}
    />
  );
}
