import assert from "node:assert/strict";
import test from "node:test";
import {
  DELIVERY_FEES_BDT,
  calculateOrderTotals,
  parseCreateOrderPayload,
} from "../src/lib/orderValidation.js";
import { createOrderService, generateOrderNumber } from "../src/services/orderService.js";

const BASE_CUSTOMER = {
  name: "Ayesha Rahman",
  phone: "01712345678",
  email: "ayesha@example.com",
  address: "House 12, Road 5, Dhanmondi",
  city: "Dhaka",
  notes: "Call before arrival",
};

test("generateOrderNumber produces expected format", () => {
  const num = generateOrderNumber(new Date("2026-12-19T00:00:00.000Z"));
  assert.match(num, /^EC-20261219-[A-F0-9]{6}$/);
});

test("parseCreateOrderPayload rejects SSLCOMMERZ, bad phone, and merges duplicate slugs", () => {
  assert.throws(
    () =>
      parseCreateOrderPayload({
        items: [{ slug: "muslin-swaddle", quantity: 1 }],
        customer: { ...BASE_CUSTOMER, phone: "12345" },
        deliveryZone: "inside_dhaka",
        paymentMethod: "SSLCOMMERZ",
      }),
    (err) => {
      assert.equal(err.status, 422);
      const fields = err.fields.map((f) => f.field);
      assert.ok(fields.includes("paymentMethod"));
      assert.ok(fields.includes("customer.phone"));
      return true;
    },
  );

  const parsed = parseCreateOrderPayload({
    items: [
      { slug: "muslin-swaddle", quantity: 2 },
      { slug: "muslin-swaddle", quantity: 1 },
    ],
    customer: { ...BASE_CUSTOMER, phone: "+880 1712-345678" },
    deliveryZone: "outside_dhaka",
    paymentMethod: "COD",
  });
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].quantity, 3);
  assert.equal(parsed.customer.phone, "+8801712345678");
});

test("calculateOrderTotals computes authoritative subtotal, delivery fee, and grand total", () => {
  const inside = calculateOrderTotals([{ unitPriceBdt: 1450, quantity: 2 }], "inside_dhaka");
  assert.equal(inside.subtotalBdt, 2900);
  assert.equal(inside.deliveryFeeBdt, DELIVERY_FEES_BDT.inside_dhaka);
  assert.equal(inside.totalBdt, 2900 + DELIVERY_FEES_BDT.inside_dhaka);

  const outside = calculateOrderTotals([{ unitPriceBdt: 1000, quantity: 1 }], "outside_dhaka");
  assert.equal(outside.totalBdt, 1000 + DELIVERY_FEES_BDT.outside_dhaka);
});

test("orderService ignores client-tampered prices and sets COD / Contact Pending statuses", async () => {
  let savedDoc = null;
  const service = createOrderService({
    async findProductsBySlugs() {
      return [
        {
          _id: "prod_1",
          slug: "muslin-swaddle",
          name: "Organic Muslin Swaddle Set",
          priceBdt: 1450,
          status: "published",
          isAvailable: true,
          stockQuantity: 5,
          isDemo: false,
        },
      ];
    },
    async createOrder(doc) {
      savedDoc = doc;
      return { ...doc, createdAt: "2026-12-19T12:00:00.000Z" };
    },
  });

  const confirmation = await service.createOrder({
    items: [{ slug: "muslin-swaddle", quantity: 2, priceBdt: 1 }], // tampered price ignored
    customer: BASE_CUSTOMER,
    deliveryZone: "inside_dhaka",
    paymentMethod: "COD",
    totalBdt: 2, // tampered total ignored
    status: "Paid", // tampered status ignored
  });

  assert.equal(confirmation.status, "Pending COD");
  assert.equal(confirmation.subtotalBdt, 2900);
  assert.equal(confirmation.totalBdt, 2900 + DELIVERY_FEES_BDT.inside_dhaka);
  assert.equal(savedDoc.status, "Pending COD");
  assert.equal(savedDoc.deliveryVerified, false);
  assert.equal(savedDoc.ipnValidated, false);
  assert.equal(savedDoc.isDemo, false);
});

test("orderService rejects drafts, out-of-stock, and excessive quantities", async () => {
  const service = createOrderService({
    async findProductsBySlugs() {
      return [
        {
          _id: "prod_draft",
          slug: "draft-item",
          name: "Draft Item",
          priceBdt: 500,
          status: "draft",
          isAvailable: true,
          stockQuantity: 10,
        },
        {
          _id: "prod_low",
          slug: "low-stock-item",
          name: "Low Stock Item",
          priceBdt: 900,
          status: "published",
          isAvailable: true,
          stockQuantity: 2,
        },
      ];
    },
    async createOrder() {
      throw new Error("Should not persist invalid order");
    },
  });

  await assert.rejects(
    () =>
      service.createOrder({
        items: [
          { slug: "draft-item", quantity: 1 },
          { slug: "low-stock-item", quantity: 4 },
        ],
        customer: BASE_CUSTOMER,
        deliveryZone: "inside_dhaka",
        paymentMethod: "CONTACT_ORDER",
      }),
    (err) => {
      assert.equal(err.status, 422);
      assert.equal(err.fields.length, 2);
      return true;
    },
  );
});

test("orderService marks orders containing demo items as isDemo so they stay out of Best Sellers", async () => {
  let savedDoc = null;
  const service = createOrderService({
    async findProductsBySlugs() {
      return [
        {
          _id: "demo_1",
          slug: "sample-rattle",
          name: "Sample Rattle",
          priceBdt: 1180,
          status: "published",
          isAvailable: true,
          stockQuantity: 8,
          isDemo: true,
        },
      ];
    },
    async createOrder(doc) {
      savedDoc = doc;
      return { ...doc, createdAt: "2026-12-19T12:00:00.000Z" };
    },
  });

  const result = await service.createOrder({
    items: [{ slug: "sample-rattle", quantity: 1 }],
    customer: BASE_CUSTOMER,
    deliveryZone: "outside_dhaka",
    paymentMethod: "CONTACT_ORDER",
  });
  assert.equal(result.status, "Contact Pending");
  assert.equal(savedDoc.isDemo, true);
});
