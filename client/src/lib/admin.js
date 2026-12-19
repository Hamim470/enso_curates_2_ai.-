import { apiFetch } from "./api";

export const ADMIN_COLLECTIONS = [
  { slug: "offers", label: "Offers/Discount" },
  { slug: "trending", label: "Trending" },
  { slug: "infant", label: "Infant" },
  { slug: "baby", label: "Baby" },
  { slug: "boys", label: "Boys" },
  { slug: "girls", label: "Girls" },
  { slug: "special-child", label: "Special Child" },
  { slug: "bags-and-accessories", label: "Bags & Accessories" },
  { slug: "lifestyle", label: "Lifestyle" },
];

export const ADMIN_SOURCE_OPTIONS = [
  { value: "owner_original", label: "Owner original photography / specs" },
  { value: "manufacturer_catalog", label: "Authorized manufacturer catalog" },
  { value: "supplier_catalog", label: "Authorized supplier catalog" },
];

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function fetchAdminAuthStatus() {
  return apiFetch("/api/admin/auth/status");
}

export function setupInitialOwner(payload) {
  return apiFetch("/api/admin/auth/setup", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginStaff(payload) {
  return apiFetch("/api/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchAdminOverview(token) {
  return apiFetch("/api/admin/overview", { headers: authHeaders(token) });
}

export function fetchAdminProducts(token, { q = "", status = "all", page = 1, pageSize = 12 } = {}) {
  return apiFetch("/api/admin/products", {
    headers: authHeaders(token),
    query: {
      q: q || undefined,
      status: status !== "all" ? status : undefined,
      page,
      pageSize,
    },
  });
}

export function createAdminProduct(token, payload) {
  return apiFetch("/api/admin/products", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminProduct(token, id, payload) {
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function archiveAdminProduct(token, id) {
  return apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: authHeaders(token),
  });
}

export function fetchAdminStaff(token) {
  return apiFetch("/api/admin/staff", { headers: authHeaders(token) });
}

export function createAdminStaff(token, payload) {
  return apiFetch("/api/admin/staff", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminStaff(token, id, payload) {
  return apiFetch(`/api/admin/staff/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}
