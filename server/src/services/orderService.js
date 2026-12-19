import crypto from "node:crypto";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "../lib/errors.js";
import { calculateOrderTotals, parseCreateOrderPayload } from "../lib/orderValidation.js";

/**
 * Generates a compact, non-sequential order reference (`EC-YYYYMMDD-XXXXXX`).
 *
 * @param {Date} [now]
 * @returns {string}
 */
export function generateOrderNumber(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `EC-${y}${m}${d}-${suffix}`;
}

/**
 * Creates an order service with an injectable repository for deterministic testing.
 *
 * @param {{
 *   findProductsBySlugs: (slugs: string[]) => Promise<any[]>,
 *   createOrder: (orderDoc: Record<string, any>) => Promise<any>,
 * }} repository
 */
export function createOrderService(repository) {
  return {
    /**
     * Validates an order request, looks up authoritative published products,
     * checks stock/availability, calculates totals server-side, and saves the order.
     *
     * @param {any} rawPayload
     * @returns {Promise<import("../contracts/orders.js").OrderConfirmation>}
     */
    async createOrder(rawPayload) {
      const input = parseCreateOrderPayload(rawPayload);
      const slugs = input.items.map((item) => item.slug);
      const productDocs = await repository.findProductsBySlugs(slugs);
      const productMap = new Map(productDocs.map((doc) => [String(doc.slug), doc]));

      const lineErrors = [];
      const confirmedItems = [];
      let containsDemoItem = false;

      input.items.forEach((item, index) => {
        const product = productMap.get(item.slug);
        if (!product || product.status !== "published") {
          lineErrors.push({
            field: `items.${index}.slug`,
            code: FIELD_ERROR_CODES.NOT_ALLOWED,
            message: `Product "${item.slug}" is no longer available.`,
          });
          return;
        }
        if (product.isAvailable !== true) {
          lineErrors.push({
            field: `items.${index}.slug`,
            code: FIELD_ERROR_CODES.NOT_ALLOWED,
            message: `${product.name} is currently out of stock.`,
          });
          return;
        }
        if (
          typeof product.stockQuantity === "number" &&
          product.stockQuantity > 0 &&
          item.quantity > product.stockQuantity
        ) {
          lineErrors.push({
            field: `items.${index}.quantity`,
            code: FIELD_ERROR_CODES.OUT_OF_RANGE,
            message: `Only ${product.stockQuantity} unit(s) of ${product.name} are available right now.`,
          });
          return;
        }

        if (product.isDemo === true) {
          containsDemoItem = true;
        }

        const unitPriceBdt = Number(product.priceBdt || 0);
        const lineTotalBdt = Math.round(unitPriceBdt * item.quantity * 100) / 100;

        confirmedItems.push({
          productId: product._id || product.id,
          slug: String(product.slug),
          name: String(product.name),
          unitPriceBdt,
          quantity: item.quantity,
          lineTotalBdt,
          returned: false,
          refunded: false,
        });
      });

      if (lineErrors.length > 0) {
        throw new AppError({
          status: 422,
          code: ERROR_CODES.VALIDATION_ERROR,
          message: "One or more items in your bag could not be ordered.",
          fields: lineErrors,
        });
      }

      const totals = calculateOrderTotals(confirmedItems, input.deliveryZone);
      const status = input.paymentMethod === "COD" ? "Pending COD" : "Contact Pending";
      const now = new Date();
      const orderNumber = generateOrderNumber(now);

      const saved = await repository.createOrder({
        orderNumber,
        status,
        paymentMethod: input.paymentMethod,
        deliveryVerified: false,
        ipnValidated: false,
        isDemo: containsDemoItem,
        deliveryZone: input.deliveryZone,
        currency: "BDT",
        subtotalBdt: totals.subtotalBdt,
        deliveryFeeBdt: totals.deliveryFeeBdt,
        totalBdt: totals.totalBdt,
        items: confirmedItems,
        customer: input.customer,
      });

      return {
        orderNumber: String(saved.orderNumber || orderNumber),
        status,
        paymentMethod: input.paymentMethod,
        deliveryZone: input.deliveryZone,
        currency: "BDT",
        subtotalBdt: totals.subtotalBdt,
        deliveryFeeBdt: totals.deliveryFeeBdt,
        totalBdt: totals.totalBdt,
        items: confirmedItems.map((item) => ({
          productId: String(item.productId),
          slug: item.slug,
          name: item.name,
          unitPriceBdt: item.unitPriceBdt,
          quantity: item.quantity,
          lineTotalBdt: item.lineTotalBdt,
        })),
        nextSteps:
          input.paymentMethod === "COD"
            ? "Our team will call or message your phone number to confirm delivery timing. Pay in cash upon delivery."
            : "Your order reference is saved. Message us on WhatsApp or Messenger with your order number to finalize confirmation.",
        createdAt: saved.createdAt
          ? new Date(saved.createdAt).toISOString()
          : now.toISOString(),
      };
    },
  };
}
