import AdminWorkspace from "@/components/AdminWorkspace";

export const metadata = {
  title: "Staff Admin — Enso Curates",
  description:
    "Role-protected staff workspace for overview metrics, catalog management, and team access control.",
};

export default function AdminPage() {
  return <AdminWorkspace />;
}
