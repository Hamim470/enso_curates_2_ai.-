import { parsePaginationQuery } from "./catalogValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const ORDER_REF_PATTERN = /^EC-\d{8}-[A-F0-9]{6}$/;

export function parseReviewListQuery(query = {}) {
  const fields = [];
  const productSlug =
    query.productSlug === undefined ? "" : String(query.productSlug).trim().toLowerCase();
  if (productSlug && (productSlug.length > 120 || !SLUG_PATTERN.test(productSlug))) {
    fields.push({
      field: "productSlug",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Invalid product identifier.",
    });
  }

  let rating = null;
  if (query.rating !== undefined && query.rating !== "") {
    const parsed = Number(query.rating);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
      fields.push({
        field: "rating",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: "Rating filter must be between 1 and 5.",
      });
    } else {
      rating = parsed;
    }
  }

  const verifiedOnly =
    query.verifiedOnly === true || query.verifiedOnly === "true" || query.verifiedOnly === "1";

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted review filters.",
      fields,
    });
  }

  const pagination = parsePaginationQuery(query);
  return { productSlug, rating, verifiedOnly, ...pagination };
}

export function parseCreateReviewPayload(body) {
  const fields = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Review details are required.",
      fields: [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message: "Provide review details." }],
    });
  }

  const productSlug = String(body.productSlug || "").trim().toLowerCase();
  const reviewerName = String(body.reviewerName || "").trim();
  const reviewerEmail = String(body.reviewerEmail || "").trim().toLowerCase();
  const orderNumber = String(body.orderNumber || "").trim().toUpperCase();
  const rating = Number(body.rating);
  const title = String(body.title || "").trim();
  const comment = String(body.comment || "").trim();

  if (!productSlug || productSlug.length > 120 || !SLUG_PATTERN.test(productSlug)) {
    fields.push({
      field: "productSlug",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Select the product you are reviewing.",
    });
  }
  if (reviewerName.length < 2 || reviewerName.length > 80) {
    fields.push({
      field: "reviewerName",
      code: reviewerName.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your name (2–80 characters).",
    });
  }
  if (reviewerEmail && (reviewerEmail.length > 160 || !EMAIL_PATTERN.test(reviewerEmail))) {
    fields.push({
      field: "reviewerEmail",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address or leave it blank.",
    });
  }
  if (orderNumber && !ORDER_REF_PATTERN.test(orderNumber)) {
    fields.push({
      field: "orderNumber",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Order reference should look like EC-YYYYMMDD-XXXXXX.",
    });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    fields.push({
      field: "rating",
      code: FIELD_ERROR_CODES.OUT_OF_RANGE,
      message: "Choose a rating from 1 to 5.",
    });
  }
  if (title.length > 120) {
    fields.push({
      field: "title",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: "Headline must be 120 characters or fewer.",
    });
  }
  if (comment.length < 10 || comment.length > 1200) {
    fields.push({
      field: "comment",
      code: comment.length < 10 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Share at least 10 characters (up to 1,200 characters).",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted review fields.",
      fields,
    });
  }

  return {
    productSlug,
    reviewerName,
    reviewerEmail,
    orderNumber,
    rating,
    title,
    comment,
  };
}

/**
 * Strips private email, order reference, and moderation fields from public review DTOs.
 *
 * @param {any} doc
 * @returns {import("../contracts/trust.js").PublicReview}
 */
export function toPublicReview(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    productSlug: String(doc.productSlug || ""),
    reviewerName: String(doc.reviewerName || "Customer"),
    rating: Math.max(1, Math.min(5, Math.round(Number(doc.rating || 5)))),
    title: doc.title ? String(doc.title) : "",
    comment: String(doc.comment || ""),
    verifiedPurchase: doc.verifiedPurchase === true && doc.isDemo !== true,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    ...(doc.isDemo ? { isDemo: true } : {}),
  };
}

export function parseContactPayload(body) {
  const fields = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Contact message details are required.",
      fields: [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message: "Provide message details." }],
    });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/[\s-]/g, "");
  const subject = String(body.subject || "").trim();
  const message = String(body.message || "").trim();

  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "name",
      code: name.length < 2 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter your name (2–120 characters).",
    });
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address so our team can reply.",
    });
  }
  if (phone && !BD_PHONE_PATTERN.test(phone)) {
    fields.push({
      field: "phone",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid Bangladesh mobile number or leave it blank.",
    });
  }
  if (subject.length < 3 || subject.length > 140) {
    fields.push({
      field: "subject",
      code: subject.length < 3 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Enter a short subject (3–140 characters).",
    });
  }
  if (message.length < 10 || message.length > 2000) {
    fields.push({
      field: "message",
      code: message.length < 10 ? FIELD_ERROR_CODES.REQUIRED : FIELD_ERROR_CODES.TOO_LONG,
      message: "Write a message between 10 and 2,000 characters.",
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

  return { name, email, phone, subject, message };
}
