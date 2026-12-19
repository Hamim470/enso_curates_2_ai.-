/**
 * Shared dependency-free constants and JSDoc contracts for Slice 12 (Staff Auth & RBAC),
 * Slice 13 (Admin Overview & Catalog Management), Slice 14 (Orders),
 * Slice 15 (Content CMS: Articles & Videos), and Slice 16 (Moderation & Support Queues).
 */

export const STAFF_ROLES = Object.freeze(["owner", "admin", "editor", "support"]);

export const ADMIN_PRODUCT_STATUSES = Object.freeze(["draft", "published", "archived"]);

export const CATALOG_SOURCES = Object.freeze([
  "supplier_catalog",
  "manufacturer_catalog",
  "owner_original",
]);

export const ORDER_STATUSES = Object.freeze([
  "Pending COD",
  "Contact Pending",
  "Confirmed",
  "Paid",
  "Delivered",
  "Cancelled",
]);

export const REVIEW_MODERATION_STATUSES = Object.freeze(["pending", "approved", "rejected"]);

export const CONTACT_STATUSES = Object.freeze(["new", "in_progress", "resolved"]);

export const STAFF_PERMISSIONS = Object.freeze({
  ADMIN_OVERVIEW: "admin:overview",
  CATALOG_READ: "catalog:read",
  CATALOG_WRITE: "catalog:write",
  CATALOG_PUBLISH: "catalog:publish",
  ORDERS_READ: "orders:read",
  ORDERS_WRITE: "orders:write",
  CONTENT_READ: "content:read",
  CONTENT_WRITE: "content:write",
  CONTENT_PUBLISH: "content:publish",
  MODERATION_READ: "moderation:read",
  MODERATION_WRITE: "moderation:write",
  STAFF_MANAGE: "staff:manage",
});

export const ROLE_PERMISSIONS = Object.freeze({
  owner: Object.freeze([
    STAFF_PERMISSIONS.ADMIN_OVERVIEW,
    STAFF_PERMISSIONS.CATALOG_READ,
    STAFF_PERMISSIONS.CATALOG_WRITE,
    STAFF_PERMISSIONS.CATALOG_PUBLISH,
    STAFF_PERMISSIONS.ORDERS_READ,
    STAFF_PERMISSIONS.ORDERS_WRITE,
    STAFF_PERMISSIONS.CONTENT_READ,
    STAFF_PERMISSIONS.CONTENT_WRITE,
    STAFF_PERMISSIONS.CONTENT_PUBLISH,
    STAFF_PERMISSIONS.MODERATION_READ,
    STAFF_PERMISSIONS.MODERATION_WRITE,
    STAFF_PERMISSIONS.STAFF_MANAGE,
  ]),
  admin: Object.freeze([
    STAFF_PERMISSIONS.ADMIN_OVERVIEW,
    STAFF_PERMISSIONS.CATALOG_READ,
    STAFF_PERMISSIONS.CATALOG_WRITE,
    STAFF_PERMISSIONS.CATALOG_PUBLISH,
    STAFF_PERMISSIONS.ORDERS_READ,
    STAFF_PERMISSIONS.ORDERS_WRITE,
    STAFF_PERMISSIONS.CONTENT_READ,
    STAFF_PERMISSIONS.CONTENT_WRITE,
    STAFF_PERMISSIONS.CONTENT_PUBLISH,
    STAFF_PERMISSIONS.MODERATION_READ,
    STAFF_PERMISSIONS.MODERATION_WRITE,
  ]),
  editor: Object.freeze([
    STAFF_PERMISSIONS.ADMIN_OVERVIEW,
    STAFF_PERMISSIONS.CATALOG_READ,
    STAFF_PERMISSIONS.CATALOG_WRITE,
    STAFF_PERMISSIONS.CONTENT_READ,
    STAFF_PERMISSIONS.CONTENT_WRITE,
  ]),
  support: Object.freeze([
    STAFF_PERMISSIONS.ADMIN_OVERVIEW,
    STAFF_PERMISSIONS.CATALOG_READ,
    STAFF_PERMISSIONS.ORDERS_READ,
    STAFF_PERMISSIONS.ORDERS_WRITE,
    STAFF_PERMISSIONS.MODERATION_READ,
    STAFF_PERMISSIONS.MODERATION_WRITE,
  ]),
});

/**
 * @typedef {"owner" | "admin" | "editor" | "support"} StaffRole
 */

/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   email: string,
 *   role: StaffRole,
 *   permissions: string[],
 *   isActive: boolean,
 *   createdAt: string,
 *   lastLoginAt: string | null,
 * }} PublicStaffUser
 */
