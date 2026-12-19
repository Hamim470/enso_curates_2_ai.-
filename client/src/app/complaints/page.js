import ComplaintsView from "@/components/ComplaintsView";

export const metadata = {
  title: "Complaints — Enso Curates",
  description:
    "Submit a private complaint and track updates securely with one-time Email OTP verification.",
};

export default function ComplaintsPage() {
  return <ComplaintsView />;
}
