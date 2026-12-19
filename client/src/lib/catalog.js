import { apiFetch } from "./api";

/**
 * Formats Bangladeshi Taka prices consistently with DESIGN.md (`৳1,250`).
 *
 * @param {number} amount
 * @returns {string}
 */
export function formatBdt(amount) {
  const num = Number(amount || 0);
  return `৳${num.toLocaleString("en-BD", {
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  })}`;
}

/**
 * Fetches all published collections with product counts.
 */
export function fetchCollections() {
  return apiFetch("/api/collections");
}

/**
 * Fetches a single published collection and paginated published/available products.
 *
 * @param {string} slug
 * @param {{ page?: number, pageSize?: number }} [params]
 */
export function fetchCollectionProducts(slug, { page = 1, pageSize = 12 } = {}) {
  return apiFetch(`/api/collections/${encodeURIComponent(slug)}`, {
    query: { page, pageSize },
  });
}

/**
 * Fetches New Arrivals sorted by publishedAt descending.
 *
 * @param {{ page?: number, pageSize?: number }} [params]
 */
export function fetchNewArrivals({ page = 1, pageSize = 12 } = {}) {
  return apiFetch("/api/products/new-arrivals", {
    query: { page, pageSize },
  });
}

export const COLLECTION_FILTER_OPTIONS = [
  { slug: "offers", label: "Offers/Discount", labelBn: "অফার/ছাড়" },
  { slug: "trending", label: "Trending", labelBn: "ট্রেন্ডিং" },
  { slug: "infant", label: "Infant", labelBn: "নবজাতক" },
  { slug: "baby", label: "Baby", labelBn: "শিশু" },
  { slug: "boys", label: "Boys", labelBn: "ছেলে শিশু" },
  { slug: "girls", label: "Girls", labelBn: "মেয়ে শিশু" },
  { slug: "special-child", label: "Special Child", labelBn: "বিশেষ চাহিদা" },
  { slug: "bags-and-accessories", label: "Bags & Accessories", labelBn: "ব্যাগ ও এক্সেসরিজ" },
  { slug: "lifestyle", label: "Lifestyle", labelBn: "লাইফস্টাইল" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first", labelBn: "নতুন আগে" },
  { value: "price_asc", label: "Price: low to high", labelBn: "দাম: কম থেকে বেশি" },
  { value: "price_desc", label: "Price: high to low", labelBn: "দাম: বেশি থেকে কম" },
  { value: "name_asc", label: "Name: A to Z", labelBn: "নাম: A থেকে Z" },
];

/**
 * Fetches published categories for the Shop All filter menu.
 */
export function fetchCategories() {
  return apiFetch("/api/categories");
}

/**
 * Searches, filters, sorts, and paginates published products across the catalog.
 *
 * @param {{
 *   q?: string,
 *   category?: string,
 *   collection?: string,
 *   minPrice?: string | number,
 *   maxPrice?: string | number,
 *   onOffer?: boolean,
 *   sort?: string,
 *   page?: number,
 *   pageSize?: number,
 * }} [params]
 */
export function fetchShopAllProducts({
  q = "",
  category = "",
  collection = "",
  minPrice = "",
  maxPrice = "",
  onOffer = false,
  sort = "newest",
  page = 1,
  pageSize = 12,
} = {}) {
  return apiFetch("/api/products", {
    query: {
      q: q ? String(q).trim() : undefined,
      category: category || undefined,
      collection: collection || undefined,
      minPrice: minPrice !== "" && minPrice !== null && minPrice !== undefined ? minPrice : undefined,
      maxPrice: maxPrice !== "" && maxPrice !== null && maxPrice !== undefined ? maxPrice : undefined,
      onOffer: onOffer ? true : undefined,
      sort: sort && sort !== "newest" ? sort : undefined,
      page,
      pageSize,
    },
  });
}

/**
 * Fetches Best Sellers (sales-backed when qualifying orders exist, otherwise curated).
 *
 * @param {{ page?: number, pageSize?: number }} [params]
 */
export function fetchBestSellers({ page = 1, pageSize = 12 } = {}) {
  return apiFetch("/api/products/best-sellers", {
    query: { page, pageSize },
  });
}

/**
 * Fetches a single published product detail DTO and related products.
 *
 * @param {string} slug
 */
export function fetchProductDetail(slug) {
  return apiFetch(`/api/products/${encodeURIComponent(String(slug || ""))}`);
}
