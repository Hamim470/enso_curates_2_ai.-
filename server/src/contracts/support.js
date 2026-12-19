/**
 * Shared constants and JSDoc contracts for Slice 9 (Complaints + Email OTP)
 * and Slice 10 (Returns & Refunds). Kept dependency-free so validation and
 * service modules run cleanly in pure Node.js unit tests.
 */

export const COMPLAINT_CATEGORIES = Object.freeze([
  "product_quality",
  "wrong_item",
  "damaged_delivery",
  "delivery_delay",
  "billing_inquiry",
  "other",
]);

export const COMPLAINT_STATUSES = Object.freeze([
  "submitted",
  "under_review",
  "awaiting_customer",
  "resolved",
  "closed",
]);

export const RETURN_REASONS = Object.freeze([
  "damaged",
  "defective",
  "wrong_item",
  "size_issue",
  "not_as_described",
  "other",
]);

export const RETURN_RESOLUTIONS = Object.freeze([
  "refund",
  "exchange",
  "store_credit",
]);

export const RETURN_STATUSES = Object.freeze([
  "submitted",
  "under_review",
  "approved",
  "rejected",
  "completed",
]);

export const RETURN_ELIGIBILITY_STATUSES = Object.freeze([
  "within_window",
  "pending_verification",
  "outside_window",
]);

export const SUPPORT_OTP_SCOPES = Object.freeze(["complaint", "return"]);

/**
 * @typedef {"product_quality" | "wrong_item" | "damaged_delivery" | "delivery_delay" | "billing_inquiry" | "other"} ComplaintCategory
 */

/**
 * @typedef {"submitted" | "under_review" | "awaiting_customer" | "resolved" | "closed"} ComplaintStatus
 */

/**
 * @typedef {{
 *   referenceCode: string,
 *   status: ComplaintStatus,
 *   message: string,
 *   createdAt: string,
 * }} ComplaintConfirmation
 */

/**
 * @typedef {{
 *   referenceCode: string,
 *   category: ComplaintCategory,
 *   subject: string,
 *   status: ComplaintStatus,
 *   orderNumber: string,
 *   customerMessage: string,
 *   maskedEmail: string,
 *   createdAt: string,
 *   updatedAt: string,
 * }} PrivateComplaintStatus
 */

/**
 * @typedef {"damaged" | "defective" | "wrong_item" | "size_issue" | "not_as_described" | "other"} ReturnReason
 */

/**
 * @typedef {"refund" | "exchange" | "store_credit"} ReturnResolutionPreference
 */

/**
 * @typedef {"submitted" | "under_review" | "approved" | "rejected" | "completed"} ReturnStatus
 */

/**
 * @typedef {"within_window" | "pending_verification" | "outside_window"} ReturnEligibilityStatus
 */

/**
 * @typedef {{
 *   referenceCode: string,
 *   status: ReturnStatus,
 *   message: string,
 *   createdAt: string,
 * }} ReturnConfirmation
 */

/**
 * @typedef {{
 *   referenceCode: string,
 *   orderNumber: string,
 *   reason: ReturnReason,
 *   resolutionPreference: ReturnResolutionPreference,
 *   itemDetails: string,
 *   status: ReturnStatus,
 *   eligibilityStatus: ReturnEligibilityStatus,
 *   customerMessage: string,
 *   maskedEmail: string,
 *   createdAt: string,
 *   updatedAt: string,
 * }} PrivateReturnStatus
 */

/**
 * @typedef {"complaint" | "return"} SupportOtpScope
 */
