import { apiFetch } from "./api";
import { PUBLIC_CONTACT_LINKS } from "./navigation";

export const MAX_CART_QUANTITY = 20;

export const DELIVERY_ZONES = [
  {
    value: "inside_dhaka",
    label: "Inside Dhaka",
    labelBn: "ঢাকার ভেতরে",
    feeBdt: 70,
    note: "Estimated delivery fee (confirm final rate before launch)",
  },
  {
    value: "outside_dhaka",
    label: "Outside Dhaka",
    labelBn: "ঢাকার বাইরে",
    feeBdt: 130,
    note: "Estimated delivery fee (confirm final rate before launch)",
  },
];

export const PAYMENT_METHODS = [
  {
    value: "COD",
    label: "Cash on Delivery (COD)",
    labelBn: "ক্যাশ অন ডেলিভারি (COD)",
    description: "Pay in cash after our team confirms your order by phone.",
  },
  {
    value: "CONTACT_ORDER",
    label: "Contact to Order (WhatsApp / Messenger)",
    labelBn: "যোগাযোগ করে অর্ডার (হোয়াটসঅ্যাপ / মেসেঞ্জার)",
    description: "Reserve your order reference now and finalize directly with our team.",
  },
];

export function getDeliveryFee(zone) {
  const match = DELIVERY_ZONES.find((item) => item.value === zone);
  return match ? match.feeBdt : 130;
}

/**
 * Submits a COD or Contact-to-Order request to Express.
 * Totals are always recalculated authoritatively on the server.
 *
 * @param {{
 *   items: Array<{ slug: string, quantity: number }>,
 *   customer: { name: string, phone: string, email?: string, address: string, city: string, notes?: string },
 *   deliveryZone: "inside_dhaka" | "outside_dhaka",
 *   paymentMethod: "COD" | "CONTACT_ORDER",
 * }} payload
 */
export function submitOrder(payload) {
  return apiFetch("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

/**
 * Builds a concise plain-text message for WhatsApp / Messenger order handoff.
 */
export function buildContactOrderMessage({ orderNumber, items, totalBdt, customerName }) {
  const lines = [
    orderNumber
      ? `Hello Enso Curates, I would like to confirm order ${orderNumber}.`
      : "Hello Enso Curates, I would like to place an order:",
  ];

  for (const item of items || []) {
    lines.push(`- ${item.name} x ${item.quantity}`);
  }

  if (typeof totalBdt === "number") {
    lines.push(`Total: ৳${totalBdt.toLocaleString("en-BD", { maximumFractionDigits: 2 })}`);
  }
  if (customerName) {
    lines.push(`Name: ${customerName}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(message) {
  if (!PUBLIC_CONTACT_LINKS.whatsappUrl) return "";
  return `${PUBLIC_CONTACT_LINKS.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function buildMessengerOrderUrl() {
  return PUBLIC_CONTACT_LINKS.messengerUrl || "";
}
