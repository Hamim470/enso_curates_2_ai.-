import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 24;
export const MAX_PRODUCT_IMAGES = 6;
export const MAX_SEARCH_LENGTH = 80;

export const ALLOWED_COLLECTION_SLUGS = Object.freeze([
  "offers",
  "trending",
  "infant",
  "baby",
  "boys",
  "girls",
  "special-child",
  "bags-and-accessories",
  "lifestyle",
]);

export const ALLOWED_SORT_OPTIONS = Object.freeze([
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
]);

/**
 * Escapes regex metacharacters so user search input cannot cause ReDoS or regex injection.
 *
 * @param {string} value
 * @returns {string}
 */
export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Validates and clamps pagination parameters to protect MongoDB Atlas Free tier capacity.
 *
 * @param {Record<string, unknown>} query
 * @returns {{ page: number, pageSize: number, skip: number }}
 */
export function parsePaginationQuery(query = {}) {
  const rawPage = query.page === undefined || query.page === "" ? 1 : Number(query.page);
  const rawPageSize =
    query.pageSize === undefined || query.pageSize === "" ? DEFAULT_PAGE_SIZE : Number(query.pageSize);

  const fields = [];
  if (!Number.isInteger(rawPage) || rawPage < 1) {
    fields.push({
      field: "page",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: "Page must be a positive whole number.",
    });
  }
  if (!Number.isInteger(rawPageSize) || rawPageSize < 1 || rawPageSize > MAX_PAGE_SIZE) {
    fields.push({
      field: "pageSize",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: `pageSize must be between 1 and ${MAX_PAGE_SIZE}.`,
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted fields.",
      fields,
    });
  }

  return {
    page: rawPage,
    pageSize: rawPageSize,
    skip: (rawPage - 1) * rawPageSize,
  };
}

/**
 * Validates Shop All discovery query parameters against strict allowlists.
 * Rejects unknown sort fields, invalid price bounds, oversized queries, or unsupported collections.
 *
 * @param {Record<string, unknown>} query
 * @returns {{
 *   q: string,
 *   category: string,
 *   collection: string,
 *   minPrice: number | null,
 *   maxPrice: number | null,
 *   onOffer: boolean,
 *   sort: "newest" | "price_asc" | "price_desc" | "name_asc",
 *   page: number,
 *   pageSize: number,
 *   skip: number,
 * }}
 */
export function parseShopAllQuery(query = {}) {
  const fields = [];

  const rawQ = query.q === undefined ? "" : String(query.q).trim();
  if (rawQ.length > MAX_SEARCH_LENGTH) {
    fields.push({
      field: "q",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
    });
  }

  const rawCategory = query.category === undefined ? "" : String(query.category).trim().toLowerCase();
  if (rawCategory && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawCategory)) {
    fields.push({
      field: "category",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Select a valid category.",
    });
  }

  const rawCollection =
    query.collection === undefined ? "" : String(query.collection).trim().toLowerCase();
  if (rawCollection && !ALLOWED_COLLECTION_SLUGS.includes(rawCollection)) {
    fields.push({
      field: "collection",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid collection.",
    });
  }

  let minPrice = null;
  if (query.minPrice !== undefined && query.minPrice !== "") {
    const parsedMin = Number(query.minPrice);
    if (!Number.isFinite(parsedMin) || parsedMin < 0) {
      fields.push({
        field: "minPrice",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: "Minimum price must be 0 or greater.",
      });
    } else {
      minPrice = parsedMin;
    }
  }

  let maxPrice = null;
  if (query.maxPrice !== undefined && query.maxPrice !== "") {
    const parsedMax = Number(query.maxPrice);
    if (!Number.isFinite(parsedMax) || parsedMax < 0) {
      fields.push({
        field: "maxPrice",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: "Maximum price must be 0 or greater.",
      });
    } else {
      maxPrice = parsedMax;
    }
  }

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    fields.push({
      field: "maxPrice",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: "Maximum price must be greater than or equal to minimum price.",
    });
  }

  const rawSort = query.sort === undefined || query.sort === "" ? "newest" : String(query.sort).trim();
  if (!ALLOWED_SORT_OPTIONS.includes(rawSort)) {
    fields.push({
      field: "sort",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Unsupported sort option.",
    });
  }

  const onOffer =
    query.onOffer === true ||
    query.onOffer === "true" ||
    query.onOffer === "1";

  const rawPage = query.page === undefined || query.page === "" ? 1 : Number(query.page);
  const rawPageSize =
    query.pageSize === undefined || query.pageSize === "" ? DEFAULT_PAGE_SIZE : Number(query.pageSize);

  if (!Number.isInteger(rawPage) || rawPage < 1) {
    fields.push({
      field: "page",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: "Page must be a positive whole number.",
    });
  }
  if (!Number.isInteger(rawPageSize) || rawPageSize < 1 || rawPageSize > MAX_PAGE_SIZE) {
    fields.push({
      field: "pageSize",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: `pageSize must be between 1 and ${MAX_PAGE_SIZE}.`,
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted fields.",
      fields,
    });
  }

  return {
    q: rawQ,
    category: rawCategory,
    collection: rawCollection,
    minPrice,
    maxPrice,
    onOffer,
    sort: /** @type {"newest" | "price_asc" | "price_desc" | "name_asc"} */ (rawSort),
    page: rawPage,
    pageSize: rawPageSize,
    skip: (rawPage - 1) * rawPageSize,
  };
}

/**
 * Validates a collection slug against the approved PRD collection list.
 *
 * @param {unknown} rawSlug
 * @returns {string}
 */
export function normalizeCollectionSlug(rawSlug) {
  const slug = String(rawSlug || "").trim().toLowerCase();
  if (!slug || !ALLOWED_COLLECTION_SLUGS.includes(slug)) {
    throw new AppError({
      status: 404,
      code: ERROR_CODES.NOT_FOUND,
      message: "The requested collection was not found.",
    });
  }
  return slug;
}

/**
 * Validates required product fields before publishing (used by Slice 2 tests & Slice 13 admin API).
 *
 * @param {Record<string, any>} input
 * @returns {import("../contracts/api.js").ApiFieldError[]}
 */
export function validateProductPayload(input) {
  const fields = [];
  if (!input || typeof input !== "object") {
    return [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message: "Product data is required." }];
  }
  if (!input.name || String(input.name).trim().length < 2) {
    fields.push({ field: "name", code: FIELD_ERROR_CODES.REQUIRED, message: "Enter a product name." });
  }
  if (!input.slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(input.slug))) {
    fields.push({ field: "slug", code: FIELD_ERROR_CODES.INVALID_FORMAT, message: "Use lowercase letters, numbers, and hyphens only." });
  }
  if (typeof input.priceBdt !== "number" || !Number.isFinite(input.priceBdt) || input.priceBdt < 0) {
    fields.push({ field: "priceBdt", code: FIELD_ERROR_CODES.OUT_OF_RANGE, message: "Enter a valid non-negative BDT price." });
  }
  if (Array.isArray(input.images) && input.images.length > MAX_PRODUCT_IMAGES) {
    fields.push({ field: "images", code: FIELD_ERROR_CODES.OUT_OF_RANGE, message: `Maximum ${MAX_PRODUCT_IMAGES} images allowed per product.` });
  }
  if (input.status === "published" && (!input.sourceAuthorized || !input.approvedByAdminId)) {
    fields.push({ field: "status", code: FIELD_ERROR_CODES.NOT_ALLOWED, message: "Admin approval and verified source authorization are required before publishing." });
  }
  return fields;
}

/**
 * Strips private/admin metadata and shapes a safe public product DTO.
 *
 * @param {any} doc
 * @returns {import("../contracts/catalog.js").PublicProduct}
 */
export function toPublicProduct(doc) {
  const images = Array.isArray(doc.images)
    ? doc.images.slice(0, MAX_PRODUCT_IMAGES).map((img) => ({
        url: String(img.url || ""),
        publicId: String(img.publicId || ""),
        alt: String(img.alt || doc.name || "Product image"),
        ...(typeof img.width === "number" ? { width: img.width } : {}),
        ...(typeof img.height === "number" ? { height: img.height } : {}),
      }))
    : [];

  const priceBdt = Number(doc.priceBdt || 0);
  const compareAt = doc.compareAtPriceBdt ? Number(doc.compareAtPriceBdt) : null;
  const isOffer = Boolean((compareAt && compareAt > priceBdt) || doc.offerLabel);
  const isAvailable = Boolean(doc.isAvailable);

  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    name: String(doc.name || ""),
    nameBn: doc.nameBn ? String(doc.nameBn) : "",
    shortDescription: String(doc.shortDescription || ""),
    priceBdt,
    compareAtPriceBdt: compareAt,
    currency: "BDT",
    isAvailable,
    status: doc.status === "published" ? "published" : doc.status === "archived" ? "archived" : "draft",
    availabilityLabel: isAvailable ? "In stock" : "Out of stock",
    categorySlug: String(doc.categorySlug || ""),
    categoryName: String(doc.categoryName || ""),
    collections: Array.isArray(doc.collections) ? doc.collections.map(String) : [],
    primaryImage: images[0] || null,
    images,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    isOffer,
    offerLabel: doc.offerLabel ? String(doc.offerLabel) : null,
    ...(doc.isDemo ? { isDemo: true } : {}),
  };
}

/**
 * Validates a product slug format before querying the database.
 *
 * @param {unknown} rawSlug
 * @returns {string}
 */
export function normalizeProductSlug(rawSlug) {
  const slug = String(rawSlug || "").trim().toLowerCase();
  if (!slug || slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new AppError({
      status: 404,
      code: ERROR_CODES.NOT_FOUND,
      message: "The requested product was not found.",
    });
  }
  return slug;
}

/**
 * Shapes a safe public product detail DTO including long description and availability count.
 * Never exposes internal admin approval or supplier authorization metadata.
 *
 * @param {any} doc
 * @returns {import("../contracts/catalog.js").PublicProductDetail}
 */
export function toPublicProductDetail(doc) {
  const base = toPublicProduct(doc);
  const stockQuantity =
    typeof doc.stockQuantity === "number" && Number.isFinite(doc.stockQuantity)
      ? Math.max(0, Math.floor(doc.stockQuantity))
      : null;

  return {
    ...base,
    description: doc.description ? String(doc.description) : base.shortDescription,
    stockQuantity,
  };
}

/**
 * Shapes a safe public collection DTO.
 *
 * @param {any} doc
 * @param {number} [productCount]
 * @returns {import("../contracts/catalog.js").PublicCollection}
 */
export function toPublicCollection(doc, productCount) {
  return {
    slug: String(doc.slug || ""),
    title: String(doc.title || ""),
    titleBn: doc.titleBn ? String(doc.titleBn) : "",
    description: String(doc.description || ""),
    descriptionBn: doc.descriptionBn ? String(doc.descriptionBn) : "",
    group: doc.group === "products" || doc.group === "special" ? doc.group : "primary",
    ...(typeof productCount === "number" ? { productCount } : {}),
  };
}
