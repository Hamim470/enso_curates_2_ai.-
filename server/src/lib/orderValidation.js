import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

export const MAX_ORDER_ITEMS = 20;
export const MAX_ITEM_QUANTITY = 20;

// Delivery fee estimates in BDT — confirm final courier rates before public launch.
export const DELIVERY_FEES_BDT = Object.freeze({
  inside_dhaka: 70,
  outside_dhaka: 130,
});

export const ALLOWED_DELIVERY_ZONES = Object.freeze(Object.keys(DELIVERY_FEES_BDT));
export const ALLOWED_PAYMENT_METHODS = Object.freeze(["COD", "CONTACT_ORDER"]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates and normalizes an incoming order request body.
 * Explicitly ignores any client-supplied prices, totals, statuses, or demo flags.
 *
 * @param {any} body
 * @returns {import("../contracts/orders.js").CreateOrderRequest}
 */
export function parseCreateOrderPayload(body) {
  const fields = [];

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Order details are required.",
      fields: [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message: "Provide order details." }],
    });
  }

  // Merge duplicate slugs safely so total requested quantity cannot bypass item cap.
  const mergedItems = new Map();
  if (!Array.isArray(body.items) || body.items.length === 0) {
    fields.push({
      field: "items",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Add at least one product to your bag before placing an order.",
    });
  } else if (body.items.length > MAX_ORDER_ITEMS) {
    fields.push({
      field: "items",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: `An order may include up to ${MAX_ORDER_ITEMS} distinct products.`,
    });
  } else {
    body.items.forEach((rawItem, index) => {
      const slug = String(rawItem?.slug || "").trim().toLowerCase();
      const qty = Number(rawItem?.quantity);

      if (!slug || slug.length > 120 || !SLUG_PATTERN.test(slug)) {
        fields.push({
          field: `items.${index}.slug`,
          code: FIELD_ERROR_CODES.INVALID_FORMAT,
          message: "One of the selected items is invalid.",
        });
        return;
      }

      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_ITEM_QUANTITY) {
        fields.push({
          field: `items.${index}.quantity`,
          code: FIELD_ERROR_CODES.OUT_OF_RANGE,
          message: `Quantity must be between 1 and ${MAX_ITEM_QUANTITY}.`,
        });
        return;
      }

      const nextQty = (mergedItems.get(slug) || 0) + qty;
      if (nextQty > MAX_ITEM_QUANTITY) {
        fields.push({
          field: `items.${index}.quantity`,
          code: FIELD_ERROR_CODES.OUT_OF_RANGE,
          message: `Maximum ${MAX_ITEM_QUANTITY} units allowed per product.`,
        });
        return;
      }
      mergedItems.set(slug, nextQty);
    });
  }

  const rawPaymentMethod = String(body.paymentMethod || "").trim().toUpperCase();
  if (!ALLOWED_PAYMENT_METHODS.includes(rawPaymentMethod)) {
    fields.push({
      field: "paymentMethod",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Choose Cash on Delivery or Contact to Order. Online payment is not enabled in the free build.",
    });
  }

  const rawZone = String(body.deliveryZone || "").trim().toLowerCase();
  if (!ALLOWED_DELIVERY_ZONES.includes(rawZone)) {
    fields.push({
      field: "deliveryZone",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select Inside Dhaka or Outside Dhaka.",
    });
  }

  const customer = body.customer && typeof body.customer === "object" ? body.customer : {};
  const name = String(customer.name || "").trim();
  const phone = String(customer.phone || "").replace(/[\s-]/g, "");
  const email = String(customer.email || "").trim().toLowerCase();
  const address = String(customer.address || "").trim();
  const city = String(customer.city || "").trim();
  const notes = String(customer.notes || "").trim();

  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "customer.name",
      code: name.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your full name (2–120 characters).",
    });
  }

  if (!BD_PHONE_PATTERN.test(phone)) {
    fields.push({
      field: "customer.phone",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid Bangladesh mobile number (e.g., 017XXXXXXXX).",
    });
  }

  if (email && (email.length > 160 || !EMAIL_PATTERN.test(email))) {
    fields.push({
      field: "customer.email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address or leave it blank.",
    });
  }

  if (address.length < 8 || address.length > 400) {
    fields.push({
      field: "customer.address",
      code: address.length < 8 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter a complete delivery address (at least 8 characters).",
    });
  }

  if (city.length < 2 || city.length > 80) {
    fields.push({
      field: "customer.city",
      code: city.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your district or city.",
    });
  }

  if (notes.length > 500) {
    fields.push({
      field: "customer.notes",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: "Delivery notes must be 500 characters or fewer.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted order details.",
      fields,
    });
  }

  return {
    items: Array.from(mergedItems.entries()).map(([slug, quantity]) => ({ slug, quantity })),
    customer: { name, phone, email, address, city, notes },
    deliveryZone: /** @type {"inside_dhaka" | "outside_dhaka"} */ (rawZone),
    paymentMethod: /** @type {"COD" | "CONTACT_ORDER"} */ (rawPaymentMethod),
  };
}

/**
 * Authoritatively computes subtotal, delivery fee, and grand total on the server.
 *
 * @param {Array<{ unitPriceBdt: number, quantity: number }>} lineItems
 * @param {"inside_dhaka" | "outside_dhaka"} deliveryZone
 */
export function calculateOrderTotals(lineItems, deliveryZone) {
  const subtotalBdt = lineItems.reduce(
    (sum, item) => sum + Number(item.unitPriceBdt) * Number(item.quantity),
    0,
  );
  const roundedSubtotal = Math.round(subtotalBdt * 100) / 100;
  const deliveryFeeBdt = DELIVERY_FEES_BDT[deliveryZone] ?? DELIVERY_FEES_BDT.outside_dhaka;
  const totalBdt = Math.round((roundedSubtotal + deliveryFeeBdt) * 100) / 100;

  return {
    subtotalBdt: roundedSubtotal,
    deliveryFeeBdt,
    totalBdt,
  };
}
