import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Boys — Enso Curates" };

export default function BoysPage() {
  return (
    <CollectionCatalogView
      slug="boys"
      title="Boys"
      titleBn="ছেলে শিশু"
      description="Clothing, essentials, and practical picks for boys."
      breadcrumbs={[{ label: "Boys" }]}
    />
  );
}
