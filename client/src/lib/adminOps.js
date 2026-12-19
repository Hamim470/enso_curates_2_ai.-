import { apiFetch } from "./api";

export const ORDER_STATUS_OPTIONS = [
  "Pending COD",
  "Contact Pending",
  "Confirmed",
  "Paid",
  "Delivered",
  "Cancelled",
];

export const ARTICLE_CATEGORY_OPTIONS = [
  { slug: "parenting-tips", label: "Parenting Tips" },
  { slug: "newborn-care", label: "Newborn Care" },
  { slug: "baby-care", label: "Baby Care" },
  { slug: "child-development", label: "Child Development" },
  { slug: "learning-activities", label: "Learning Activities" },
  { slug: "buying-guides", label: "Buying Guides" },
];

export const VIDEO_CATEGORY_OPTIONS = [
  { slug: "demonstrations", label: "Demonstrations" },
  { slug: "reviews", label: "Reviews" },
  { slug: "tutorials", label: "Tutorials" },
  { slug: "showcases", label: "Showcases" },
  { slug: "parenting-guides", label: "Parenting Guides" },
];

export const REVIEW_STATUS_OPTIONS = ["pending", "approved", "rejected"];
export const COMPLAINT_STATUS_OPTIONS = [
  "submitted",
  "under_review",
  "awaiting_customer",
  "resolved",
  "closed",
];
export const RETURN_STATUS_OPTIONS = [
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "completed",
];
export const CONTACT_STATUS_OPTIONS = ["new", "in_progress", "resolved"];

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function listQuery({ q = "", status = "all", page = 1, pageSize = 24 } = {}) {
  return {
    q: q || undefined,
    status: status !== "all" ? status : undefined,
    page,
    pageSize,
  };
}

// Slice 14: Orders
export function fetchAdminOrders(token, params) {
  return apiFetch("/api/admin/orders", { headers: authHeaders(token), query: listQuery(params) });
}

export function updateAdminOrder(token, id, payload) {
  return apiFetch(`/api/admin/orders/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

// Slice 15: Articles & Videos CMS
export function fetchAdminArticles(token, params) {
  return apiFetch("/api/admin/articles", { headers: authHeaders(token), query: listQuery(params) });
}

export function createAdminArticle(token, payload) {
  return apiFetch("/api/admin/articles", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminArticle(token, id, payload) {
  return apiFetch(`/api/admin/articles/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function fetchAdminVideos(token, params) {
  return apiFetch("/api/admin/videos", { headers: authHeaders(token), query: listQuery(params) });
}

export function createAdminVideo(token, payload) {
  return apiFetch("/api/admin/videos", {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function updateAdminVideo(token, id, payload) {
  return apiFetch(`/api/admin/videos/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

// Slice 16: Moderation & Support Queues
export function fetchAdminReviews(token, params) {
  return apiFetch("/api/admin/reviews", { headers: authHeaders(token), query: listQuery(params) });
}

export function moderateAdminReview(token, id, payload) {
  return apiFetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function fetchAdminComplaints(token, params) {
  return apiFetch("/api/admin/complaints", { headers: authHeaders(token), query: listQuery(params) });
}

export function updateAdminComplaint(token, id, payload) {
  return apiFetch(`/api/admin/complaints/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function fetchAdminReturns(token, params) {
  return apiFetch("/api/admin/returns", { headers: authHeaders(token), query: listQuery(params) });
}

export function updateAdminReturn(token, id, payload) {
  return apiFetch(`/api/admin/returns/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}

export function fetchAdminContactMessages(token, params) {
  return apiFetch("/api/admin/contact-messages", { headers: authHeaders(token), query: listQuery(params) });
}

export function updateAdminContactMessage(token, id, payload) {
  return apiFetch(`/api/admin/contact-messages/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
}
