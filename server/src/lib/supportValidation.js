import {
  COMPLAINT_CATEGORIES,
  RETURN_REASONS,
  RETURN_RESOLUTIONS,
  SUPPORT_OTP_SCOPES,
} from "../contracts/support.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";
import { maskEmail } from "./supportSecurity.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const ORDER_REF_PATTERN = /^EC-\d{8}-[A-F0-9]{6}$/;
const SUPPORT_REF_PATTERN = /^(?:CMP|RET)-\d{8}-[A-F0-9]{8}$/;
const OTP_CODE_PATTERN = /^\d{6}$/;

export const RETURN_WINDOW_DAYS = 7;

export const RETURN_POLICY = Object.freeze({
  windowDays: RETURN_WINDOW_DAYS,
  currency: "BDT",
  summary:
    "Eligible items may be requested for return, exchange, or refund within 7 calendar days of delivery, subject to staff review.",
  eligibilityRules: [
    "Request must be submitted within 7 calendar days of the verified delivery date.",
    "Items must be unused, unwashed, and in original packaging with tags intact unless damaged or defective on arrival.",
    "Hygiene-sensitive opened infant care items may only qualify if defective, damaged, or wrong item delivered.",
    "Refund amounts and replacement eligibility are confirmed by staff after inspection.",
  ],
  processSteps: [
    "Submit a return request with your order number and the email used during checkout.",
    "Keep your generated RET reference code to track status securely via Email OTP verification.",
    "Our support team reviews eligibility and contacts you to coordinate pickup or next steps.",
    "Approved refunds or exchanges are processed after inspection completes.",
  ],
});

function assertObjectBody(body, message) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      fields: [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message }],
    });
  }
}

export function normalizeSupportReferenceCode(raw, expectedPrefix) {
  const value = String(raw || "").trim().toUpperCase();
  if (!SUPPORT_REF_PATTERN.test(value)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Enter a valid support reference code.",
      fields: [
        {
          field: "referenceCode",
          code: FIELD_ERROR_CODES.INVALID_FORMAT,
          message: `Reference code should look like ${expectedPrefix}-YYYYMMDD-XXXXXXXX.`,
        },
      ],
    });
  }
  if (expectedPrefix && !value.startsWith(`${expectedPrefix}-`)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Reference code does not match this support type.",
      fields: [
        {
          field: "referenceCode",
          code: FIELD_ERROR_CODES.INVALID_FORMAT,
          message: `Expected a ${expectedPrefix}- reference code.`,
        },
      ],
    });
  }
  return value;
}

export function parseCreateComplaintPayload(body) {
  assertObjectBody(body, "Complaint details are required.");
  const fields = [];

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/[\s-]/g, "");
  const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
  const category = String(body.category || "").trim().toLowerCase();
  const subject = String(body.subject || "").trim();
  const description = String(body.description || "").trim();

  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "name",
      code: name.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your full name (2–120 characters).",
    });
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address so you can verify and track this complaint.",
    });
  }
  if (phone && !BD_PHONE_PATTERN.test(phone)) {
    fields.push({
      field: "phone",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid Bangladesh mobile number or leave it blank.",
    });
  }
  if (orderNumber && !ORDER_REF_PATTERN.test(orderNumber)) {
    fields.push({
      field: "orderNumber",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Order reference should look like EC-YYYYMMDD-XXXXXX.",
    });
  }
  if (!COMPLAINT_CATEGORIES.includes(category)) {
    fields.push({
      field: "category",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid complaint category.",
    });
  }
  if (subject.length < 4 || subject.length > 140) {
    fields.push({
      field: "subject",
      code: subject.length < 4 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter a clear subject (4–140 characters).",
    });
  }
  if (description.length < 15 || description.length > 2500) {
    fields.push({
      field: "description",
      code: description.length < 15 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
      message: "Describe the issue using 15 to 2,500 characters.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted complaint fields.",
      fields,
    });
  }

  return { name, email, phone, orderNumber, category, subject, description };
}

export function parseCreateReturnPayload(body) {
  assertObjectBody(body, "Return request details are required.");
  const fields = [];

  const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/[\s-]/g, "");
  const reason = String(body.reason || "").trim().toLowerCase();
  const resolutionPreference = String(body.resolutionPreference || "").trim().toLowerCase();
  const itemDetails = String(body.itemDetails || "").trim();
  const description = String(body.description || "").trim();

  if (!ORDER_REF_PATTERN.test(orderNumber)) {
    fields.push({
      field: "orderNumber",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid order number (EC-YYYYMMDD-XXXXXX).",
    });
  }
  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "name",
      code: name.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your full name (2–120 characters).",
    });
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter the email address used for your order so we can verify tracking.",
    });
  }
  if (phone && !BD_PHONE_PATTERN.test(phone)) {
    fields.push({
      field: "phone",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid Bangladesh mobile number or leave it blank.",
    });
  }
  if (!RETURN_REASONS.includes(reason)) {
    fields.push({
      field: "reason",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid return reason.",
    });
  }
  if (!RETURN_RESOLUTIONS.includes(resolutionPreference)) {
    fields.push({
      field: "resolutionPreference",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Choose refund, exchange, or store credit.",
    });
  }
  if (itemDetails.length < 3 || itemDetails.length > 400) {
    fields.push({
      field: "itemDetails",
      code: itemDetails.length < 3 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "List the item(s) you want to return (3–400 characters).",
    });
  }
  if (description.length < 15 || description.length > 2000) {
    fields.push({
      field: "description",
      code: description.length < 15 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
      message: "Provide return details using 15 to 2,000 characters.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted return request fields.",
      fields,
    });
  }

  return {
    orderNumber,
    name,
    email,
    phone,
    reason,
    resolutionPreference,
    itemDetails,
    description,
  };
}

export function parseOtpRequestPayload(body) {
  assertObjectBody(body, "Verification request details are required.");
  const fields = [];

  const scope = String(body.scope || "").trim().toLowerCase();
  const referenceCode = String(body.referenceCode || "").trim().toUpperCase();
  const email = String(body.email || "").trim().toLowerCase();

  if (!SUPPORT_OTP_SCOPES.includes(scope)) {
    fields.push({
      field: "scope",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Choose complaint or return lookup.",
    });
  }
  const expectedPrefix = scope === "return" ? "RET" : "CMP";
  if (!SUPPORT_REF_PATTERN.test(referenceCode) || (SUPPORT_OTP_SCOPES.includes(scope) && !referenceCode.startsWith(`${expectedPrefix}-`))) {
    fields.push({
      field: "referenceCode",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: `Enter a valid ${expectedPrefix}- reference code.`,
    });
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted verification fields.",
      fields,
    });
  }

  return { scope, referenceCode, email };
}

export function parseOtpVerifyPayload(body) {
  const base = parseOtpRequestPayload(body);
  const code = String(body.code || "").trim();

  if (!OTP_CODE_PATTERN.test(code)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Enter the 6-digit verification code sent to your email.",
      fields: [
        {
          field: "code",
          code: FIELD_ERROR_CODES.INVALID_FORMAT,
          message: "Verification code must be exactly 6 digits.",
        },
      ],
    });
  }

  return { ...base, code };
}

/**
 * Computes authoritative 7-day return eligibility from a matched order document.
 *
 * @param {any} order
 * @param {Date} [now]
 * @returns {"within_window" | "pending_verification" | "outside_window"}
 */
export function evaluateReturnEligibility(order, now = new Date()) {
  if (!order) {
    return "pending_verification";
  }
  if (order.status !== "Delivered") {
    return "pending_verification";
  }
  const deliveredRaw = order.deliveredAt || order.updatedAt || order.createdAt;
  if (!deliveredRaw) {
    return "pending_verification";
  }
  const deliveredTime = new Date(deliveredRaw).getTime();
  if (!Number.isFinite(deliveredTime)) {
    return "pending_verification";
  }
  const diffMs = now.getTime() - deliveredTime;
  const maxMs = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return diffMs <= maxMs ? "within_window" : "outside_window";
}

/**
 * Shapes a private customer-facing complaint DTO (strips internal notes & full PII).
 * @returns {import("../contracts/support.js").PrivateComplaintStatus}
 */
export function toPrivateComplaintStatus(doc) {
  return {
    referenceCode: String(doc.referenceCode || ""),
    category: doc.category,
    subject: String(doc.subject || ""),
    status: doc.status,
    orderNumber: doc.orderNumber ? String(doc.orderNumber) : "",
    customerMessage: String(doc.customerMessage || "Your complaint is queued for review."),
    maskedEmail: maskEmail(doc.email),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

/**
 * Shapes a private customer-facing return DTO (strips internal refund/notes & full PII).
 * @returns {import("../contracts/support.js").PrivateReturnStatus}
 */
export function toPrivateReturnStatus(doc) {
  return {
    referenceCode: String(doc.referenceCode || ""),
    orderNumber: String(doc.orderNumber || ""),
    reason: doc.reason,
    resolutionPreference: doc.resolutionPreference,
    itemDetails: String(doc.itemDetails || ""),
    status: doc.status,
    eligibilityStatus: doc.eligibilityStatus || "pending_verification",
    customerMessage: String(
      doc.customerMessage || "Your return request is queued for staff review.",
    ),
    maskedEmail: maskEmail(doc.email),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}
