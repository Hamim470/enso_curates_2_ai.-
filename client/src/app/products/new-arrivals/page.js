import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "New Arrivals — Enso Curates" };

export default function NewArrivalsPage() {
  return (
    <CollectionCatalogView
      mode="new-arrivals"
      title="New Arrivals"
      titleBn="নতুন পণ্য"
      description="Published products ordered strictly by publication and availability date."
      breadcrumbs={[{ label: "Products", href: "/products" }, { label: "New Arrivals" }]}
    />
  );
}
