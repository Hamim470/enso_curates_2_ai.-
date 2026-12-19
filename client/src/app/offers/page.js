import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Offers/Discount — Enso Curates" };

export default function OffersPage() {
  return (
    <CollectionCatalogView
      slug="offers"
      title="Offers/Discount"
      titleBn="অফার/ছাড়"
      description="Approved offers and discounted essentials across Enso Curates collections."
      breadcrumbs={[{ label: "Offers/Discount" }]}
    />
  );
}
