import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_PAGE_SIZE,
  escapeRegex,
  normalizeCollectionSlug,
  normalizeProductSlug,
  parsePaginationQuery,
  parseShopAllQuery,
  toPublicProduct,
  toPublicProductDetail,
  validateProductPayload,
} from "../src/lib/catalogValidation.js";
import { createCatalogService } from "../src/services/catalogService.js";

const SAMPLE_PRODUCTS = [
  {
    _id: "prod_1",
    slug: "swaddle-set",
    name: "Cotton Swaddle Set",
    shortDescription: "Soft muslin wraps",
    priceBdt: 1450,
    compareAtPriceBdt: 1650,
    currency: "BDT",
    categorySlug: "bedding",
    categoryName: "Bedding",
    collections: ["infant", "offers"],
    images: [{ url: "https://res.cloudinary.com/demo/image.jpg", publicId: "ec/1", alt: "Swaddle" }],
    stockQuantity: 12,
    isAvailable: true,
    status: "published",
    publishedAt: "2026-12-10T00:00:00.000Z",
    isCuratedBestSeller: true,
    catalogSource: "supplier_catalog",
    sourceReference: "INTERNAL-SUPPLIER-42",
    approvedByAdminId: "admin_1",
  },
  {
    _id: "prod_2",
    slug: "newer-rattle",
    name: "Wooden Rattle",
    shortDescription: "Smooth beechwood rattle",
    priceBdt: 980,
    currency: "BDT",
    categorySlug: "play",
    categoryName: "Play",
    collections: ["infant", "baby"],
    images: [],
    stockQuantity: 4,
    isAvailable: true,
    status: "published",
    publishedAt: "2026-12-15T00:00:00.000Z",
    isCuratedBestSeller: true,
  },
  {
    _id: "prod_draft",
    slug: "draft-item",
    name: "Hidden Draft",
    shortDescription: "Must not leak",
    priceBdt: 500,
    categorySlug: "play",
    categoryName: "Play",
    collections: ["infant"],
    images: [],
    isAvailable: true,
    status: "draft",
    publishedAt: "2026-12-18T00:00:00.000Z",
    isCuratedBestSeller: true,
  },
  {
    _id: "prod_unavail",
    slug: "unavailable-item",
    name: "Unavailable Item",
    shortDescription: "Must not appear in available collection lists",
    priceBdt: 750,
    categorySlug: "play",
    categoryName: "Play",
    collections: ["infant"],
    images: [],
    isAvailable: false,
    status: "published",
    publishedAt: "2026-12-16T00:00:00.000Z",
    isCuratedBestSeller: true,
  },
];

function createFakeRepo({ salesRanking = [] } = {}) {
  const collections = [
    { slug: "infant", title: "Infant", description: "Early months", group: "primary", status: "published" },
    { slug: "baby", title: "Baby", description: "Everyday care", group: "primary", status: "draft" },
  ];
  const categories = [
    { slug: "bedding", name: "Bedding", status: "published" },
    { slug: "play", name: "Play", status: "published" },
    { slug: "internal", name: "Hidden", status: "draft" },
  ];

  return {
    async findPublishedCategories() {
      return categories;
    },
    async findPublishedCollections() {
      return collections;
    },
    async findCollectionBySlug(slug) {
      return collections.find((c) => c.slug === slug) || null;
    },
    async countPublishedProductsByCollection(slug) {
      return SAMPLE_PRODUCTS.filter(
        (p) => p.status === "published" && p.isAvailable && p.collections.includes(slug),
      ).length;
    },
    async findPublishedProductsByCollection(slug, { skip, limit }) {
      const matched = SAMPLE_PRODUCTS.filter(
        (p) => p.status === "published" && p.isAvailable && p.collections.includes(slug),
      );
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async searchPublishedProducts({ q, category, collection, minPrice, maxPrice, onOffer, sort, skip, limit }) {
      let matched = SAMPLE_PRODUCTS.filter((p) => p.status === "published" && p.isAvailable);
      if (q) {
        const needle = q.toLowerCase();
        matched = matched.filter(
          (p) =>
            p.name.toLowerCase().includes(needle) ||
            p.shortDescription.toLowerCase().includes(needle),
        );
      }
      if (category) {
        matched = matched.filter((p) => p.categorySlug === category);
      }
      if (collection) {
        matched = matched.filter((p) => p.collections.includes(collection));
      }
      if (minPrice !== null) {
        matched = matched.filter((p) => p.priceBdt >= minPrice);
      }
      if (maxPrice !== null) {
        matched = matched.filter((p) => p.priceBdt <= maxPrice);
      }
      if (onOffer) {
        matched = matched.filter((p) => p.compareAtPriceBdt && p.compareAtPriceBdt > p.priceBdt);
      }
      if (sort === "price_asc") matched.sort((a, b) => a.priceBdt - b.priceBdt);
      else if (sort === "price_desc") matched.sort((a, b) => b.priceBdt - a.priceBdt);
      else if (sort === "name_asc") matched.sort((a, b) => a.name.localeCompare(b.name));
      else matched.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async findNewArrivals({ skip, limit }) {
      const matched = SAMPLE_PRODUCTS.filter((p) => p.status === "published" && p.isAvailable);
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async getQualifyingSalesProductRanking() {
      return salesRanking;
    },
    async findPublishedProductsByIds(ids) {
      return SAMPLE_PRODUCTS.filter((p) => ids.includes(p._id));
    },
    async findCuratedBestSellers({ skip, limit }) {
      const matched = SAMPLE_PRODUCTS.filter(
        (p) => p.status === "published" && p.isAvailable && p.isCuratedBestSeller,
      );
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async findPublishedProductBySlug(slug) {
      return SAMPLE_PRODUCTS.find((p) => p.slug === slug && p.status === "published") || null;
    },
    async findRelatedPublishedProducts(product, limit = 3) {
      return SAMPLE_PRODUCTS.filter(
        (p) => p.status === "published" && p.isAvailable && p.slug !== product.slug,
      ).slice(0, limit);
    },
  };
}

test("parsePaginationQuery enforces bounded Atlas Free limits", () => {
  assert.deepEqual(parsePaginationQuery({ page: "2", pageSize: "12" }), {
    page: 2,
    pageSize: 12,
    skip: 12,
  });
  assert.throws(() => parsePaginationQuery({ page: "0" }));
  assert.throws(() => parsePaginationQuery({ pageSize: String(MAX_PAGE_SIZE + 1) }));
});

test("escapeRegex neutralizes regex metacharacters", () => {
  assert.equal(escapeRegex("baby (0-6)+.*"), "baby \\(0-6\\)\\+\\.\\*");
});

test("parseShopAllQuery rejects unsupported sort, bad price bounds, and unknown collection", () => {
  assert.throws(
    () => parseShopAllQuery({ sort: "hacked_field" }),
    (err) => err.status === 422 && err.fields.some((f) => f.field === "sort"),
  );
  assert.throws(
    () => parseShopAllQuery({ minPrice: "2000", maxPrice: "1000" }),
    (err) => err.status === 422 && err.fields.some((f) => f.field === "maxPrice"),
  );
  assert.throws(
    () => parseShopAllQuery({ collection: "secret-admin" }),
    (err) => err.status === 422 && err.fields.some((f) => f.field === "collection"),
  );
});

test("normalizeCollectionSlug rejects unknown slugs with 404 AppError", () => {
  assert.equal(normalizeCollectionSlug("Special-Child"), "special-child");
  assert.throws(
    () => normalizeCollectionSlug("non-existent-collection"),
    (err) => err.status === 404 && err.code === "NOT_FOUND",
  );
});

test("toPublicProduct strips private catalog/admin metadata", () => {
  const pub = toPublicProduct(SAMPLE_PRODUCTS[0]);
  assert.equal("catalogSource" in pub, false);
  assert.equal("sourceReference" in pub, false);
  assert.equal("approvedByAdminId" in pub, false);
  assert.equal("stockQuantity" in pub, false);
  assert.equal(pub.isOffer, true);
  assert.equal(pub.availabilityLabel, "In stock");
});

test("validateProductPayload enforces image cap and admin approval for publish", () => {
  const errs = validateProductPayload({
    name: "A",
    slug: "Bad Slug",
    priceBdt: -10,
    images: new Array(7).fill({}),
    status: "published",
    sourceAuthorized: false,
  });
  const fields = errs.map((e) => e.field);
  assert.ok(fields.includes("name"));
  assert.ok(fields.includes("slug"));
  assert.ok(fields.includes("priceBdt"));
  assert.ok(fields.includes("images"));
  assert.ok(fields.includes("status"));
});

test("listCategories excludes draft categories", async () => {
  const service = createCatalogService(createFakeRepo());
  const cats = await service.listCategories();
  assert.deepEqual(
    cats.map((c) => c.slug),
    ["bedding", "play"],
  );
});

test("searchProducts filters by text, category, offer, price, and sort safely", async () => {
  const service = createCatalogService(createFakeRepo());
  const res1 = await service.searchProducts({ q: "rattle" });
  assert.deepEqual(res1.data.map((p) => p.id), ["prod_2"]);

  const res2 = await service.searchProducts({ onOffer: "true" });
  assert.deepEqual(res2.data.map((p) => p.id), ["prod_1"]);

  const res3 = await service.searchProducts({ sort: "price_asc" });
  assert.deepEqual(res3.data.map((p) => p.id), ["prod_2", "prod_1"]);

  const res4 = await service.searchProducts({ category: "bedding", minPrice: 1000, maxPrice: 1600 });
  assert.deepEqual(res4.data.map((p) => p.id), ["prod_1"]);

  const empty = await service.searchProducts({ q: "nonexistent" });
  assert.equal(empty.data.length, 0);
  assert.equal(empty.pagination.total, 0);
});

test("getCollectionProducts excludes drafts and unavailable items", async () => {
  const service = createCatalogService(createFakeRepo());
  const result = await service.getCollectionProducts("infant", { page: 1, pageSize: 12 });
  assert.equal(result.data.items.length, 2);
  assert.deepEqual(result.data.items.map((p) => p.id), ["prod_1", "prod_2"]);
});

test("getCollectionProducts rejects draft collection", async () => {
  const service = createCatalogService(createFakeRepo());
  await assert.rejects(
    () => service.getCollectionProducts("baby", {}),
    (err) => err.status === 404,
  );
});

test("getNewArrivals sorts descending by publishedAt", async () => {
  const service = createCatalogService(createFakeRepo());
  const result = await service.getNewArrivals({ page: 1, pageSize: 12 });
  assert.deepEqual(result.data.map((p) => p.id), ["prod_2", "prod_1"]);
});

test("getBestSellers returns curated notice when no qualifying sales exist", async () => {
  const service = createCatalogService(createFakeRepo({ salesRanking: [] }));
  const result = await service.getBestSellers({ page: 1, pageSize: 12 });
  assert.equal(result.data.rankingSource, "curated");
  assert.equal(result.data.claimAllowed, false);
  assert.equal(result.data.items.length, 2);
});

test("getBestSellers honors verified order ranking when qualifying sales exist", async () => {
  const service = createCatalogService(
    createFakeRepo({
      salesRanking: [
        { productId: "prod_2", netQty: 14 },
        { productId: "prod_1", netQty: 6 },
      ],
    }),
  );
  const result = await service.getBestSellers({ page: 1, pageSize: 12 });
  assert.equal(result.data.rankingSource, "verified_sales");
  assert.equal(result.data.claimAllowed, true);
  assert.deepEqual(result.data.items.map((p) => p.id), ["prod_2", "prod_1"]);
});

test("normalizeProductSlug and getProductBySlug handle valid, draft, and out-of-stock products", async () => {
  assert.equal(normalizeProductSlug("Swaddle-Set"), "swaddle-set");
  assert.throws(() => normalizeProductSlug("../admin"), (err) => err.status === 404);

  const detail = toPublicProductDetail(SAMPLE_PRODUCTS[0]);
  assert.equal(detail.stockQuantity, 12);
  assert.equal("approvedByAdminId" in detail, false);

  const service = createCatalogService(createFakeRepo());
  const found = await service.getProductBySlug("swaddle-set");
  assert.equal(found.product.slug, "swaddle-set");
  assert.deepEqual(found.relatedProducts.map((p) => p.slug), ["newer-rattle"]);

  const outOfStock = await service.getProductBySlug("unavailable-item");
  assert.equal(outOfStock.product.isAvailable, false);
  assert.equal(outOfStock.product.availabilityLabel, "Out of stock");

  await assert.rejects(
    () => service.getProductBySlug("draft-item"),
    (err) => err.status === 404,
  );
});
