import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Baby — Enso Curates" };

export default function BabyPage() {
  return (
    <CollectionCatalogView
      slug="baby"
      title="Baby"
      titleBn="শিশু"
      description="Everyday clothing, comfort, and care essentials for babies."
      breadcrumbs={[{ label: "Baby" }]}
    />
  );
}
