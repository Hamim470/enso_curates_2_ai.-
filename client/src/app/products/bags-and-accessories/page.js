import CollectionCatalogView from "@/components/CollectionCatalogView";

export const metadata = { title: "Bags & Accessories — Enso Curates" };

export default function BagsAndAccessoriesPage() {
  return (
    <CollectionCatalogView
      slug="bags-and-accessories"
      title="Bags & Accessories"
      titleBn="ব্যাগ ও এক্সেসরিজ"
      description="Everyday family bags, organizers, and practical carry accessories."
      breadcrumbs={[{ label: "Products", href: "/products" }, { label: "Bags & Accessories" }]}
    />
  );
}
