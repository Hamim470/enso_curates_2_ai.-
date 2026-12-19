import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Girls — Enso Curates" };

export default function GirlsPage() {
  return (
    <CollectionCatalogView
      slug="girls"
      title="Girls"
      titleBn="মেয়ে শিশু"
      description="Clothing, essentials, and practical picks for girls."
      breadcrumbs={[{ label: "Girls" }]}
    />
  );
}
