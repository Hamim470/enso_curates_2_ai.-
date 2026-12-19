import {
  ADMIN_PRODUCT_STATUSES,
  CONTACT_STATUSES,
  ORDER_STATUSES,
  REVIEW_MODERATION_STATUSES,
} from "../contracts/admin.js";
import { COMPLAINT_STATUSES, RETURN_STATUSES } from "../contracts/support.js";
import { MAX_SEARCH_LENGTH, parsePaginationQuery } from "./catalogValidation.js";
import {
  ALLOWED_VIDEO_FORMATS,
  ARTICLE_CATEGORIES,
  VIDEO_CATEGORIES,
  extractYouTubeId,
} from "./contentValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ARTICLE_CAT_SLUGS = new Set(ARTICLE_CATEGORIES.map((c) => c.slug));
const VIDEO_CAT_SLUGS = new Set(VIDEO_CATEGORIES.map((c) => c.slug));

function assertObject(body, message) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message,
      fields: [{ field: "body", code: FIELD_ERROR_CODES.REQUIRED, message }],
    });
  }
}

function isSafeMediaUrl(url) {
  const value = String(url || "").trim();
  if (!value) return true;
  if (value.length > 500) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseStatusListQuery(query = {}, allowedStatuses = []) {
  const fields = [];
  const q = query.q === undefined ? "" : String(query.q).trim();
  if (q.length > MAX_SEARCH_LENGTH) {
    fields.push({
      field: "q",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
    });
  }

  const rawStatus =
    query.status === undefined || query.status === "" ? "all" : String(query.status).trim();
  if (rawStatus !== "all" && !allowedStatuses.includes(rawStatus)) {
    fields.push({
      field: "status",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Unsupported status filter.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted filters.",
      fields,
    });
  }

  return { q, status: rawStatus, ...parsePaginationQuery(query) };
}

export function parseAdminOrderUpdatePayload(body) {
  assertObject(body, "Order update details are required.");
  const fields = [];
  const updates = {};

  if (body.status !== undefined) {
    const status = String(body.status).trim();
    if (!ORDER_STATUSES.includes(status)) {
      fields.push({
        field: "status",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid order status.",
      });
    } else {
      updates.status = status;
    }
  }

  if (body.deliveryVerified !== undefined) {
    if (typeof body.deliveryVerified !== "boolean") {
      fields.push({
        field: "deliveryVerified",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "deliveryVerified must be true or false.",
      });
    } else {
      updates.deliveryVerified = body.deliveryVerified;
    }
  }

  if (Object.keys(updates).length === 0 && fields.length === 0) {
    fields.push({
      field: "body",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Provide an order status or delivery verification flag.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted order fields.",
      fields,
    });
  }

  return updates;
}

export function parseAdminArticlePayload(body, { isPartial = false } = {}) {
  assertObject(body, "Article details are required.");
  const fields = [];
  const data = {};

  if (!isPartial || body.title !== undefined) {
    const title = String(body.title || "").trim();
    if (title.length < 4 || title.length > 180) {
      fields.push({
        field: "title",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Article title must be 4–180 characters.",
      });
    } else {
      data.title = title;
    }
  }

  if (!isPartial || body.titleBn !== undefined) {
    data.titleBn = String(body.titleBn || "").trim().slice(0, 220);
  }

  if (!isPartial || body.slug !== undefined) {
    const slug = String(body.slug || "").trim().toLowerCase();
    if (!slug || slug.length > 120 || !SLUG_PATTERN.test(slug)) {
      fields.push({
        field: "slug",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Use lowercase letters, numbers, and hyphens only.",
      });
    } else {
      data.slug = slug;
    }
  }

  if (!isPartial || body.excerpt !== undefined) {
    const excerpt = String(body.excerpt || "").trim();
    if (excerpt.length < 15 || excerpt.length > 400) {
      fields.push({
        field: "excerpt",
        code: excerpt.length < 15 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
        message: "Excerpt must be 15–400 characters.",
      });
    } else {
      data.excerpt = excerpt;
    }
  }

  if (!isPartial || body.category !== undefined) {
    const category = String(body.category || "").trim().toLowerCase();
    if (!ARTICLE_CAT_SLUGS.has(category)) {
      fields.push({
        field: "category",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid article category.",
      });
    } else {
      data.category = category;
    }
  }

  if (!isPartial || body.readingTimeMinutes !== undefined) {
    const mins = Number(body.readingTimeMinutes ?? 4);
    data.readingTimeMinutes = Number.isFinite(mins)
      ? Math.max(1, Math.min(60, Math.round(mins)))
      : 4;
  }

  if (body.coverImageUrl !== undefined) {
    const cover = String(body.coverImageUrl || "").trim();
    if (cover && !isSafeMediaUrl(cover)) {
      fields.push({
        field: "coverImageUrl",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Cover image URL must use https://, http://, or a relative path.",
      });
    } else {
      data.coverImageUrl = cover || null;
    }
  }

  if (body.coverImageAlt !== undefined) {
    data.coverImageAlt = String(body.coverImageAlt || "").trim().slice(0, 200);
  }

  if (!isPartial || body.sections !== undefined) {
    const rawSections = Array.isArray(body.sections) ? body.sections : [];
    const cleaned = rawSections
      .filter((s) => s && typeof s.text === "string" && s.text.trim())
      .slice(0, 20)
      .map((s) => ({
        heading: String(s.heading || "").trim().slice(0, 160),
        text: String(s.text).trim().slice(0, 3000),
      }));
    if (cleaned.length === 0) {
      fields.push({
        field: "sections",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Include at least one article section with text.",
      });
    } else {
      data.sections = cleaned;
    }
  }

  if (!isPartial || body.expertReviewed !== undefined) {
    data.expertReviewed = body.expertReviewed === true;
  }
  if (!isPartial || body.reviewerName !== undefined) {
    data.reviewerName = String(body.reviewerName || "").trim().slice(0, 120);
  }
  if (!isPartial || body.reviewerCredentials !== undefined) {
    data.reviewerCredentials = String(body.reviewerCredentials || "").trim().slice(0, 200);
  }
  if (!isPartial || body.reviewedAt !== undefined) {
    if (!body.reviewedAt) {
      data.reviewedAt = null;
    } else {
      const dt = new Date(body.reviewedAt);
      if (Number.isNaN(dt.getTime())) {
        fields.push({
          field: "reviewedAt",
          code: FIELD_ERROR_CODES.INVALID_FORMAT,
          message: "Provide a valid review date.",
        });
      } else {
        data.reviewedAt = dt;
      }
    }
  }

  if (!isPartial || body.disclaimer !== undefined) {
    data.disclaimer = String(body.disclaimer || "").trim().slice(0, 400);
  }

  if (!isPartial || body.status !== undefined) {
    const status = String(body.status || "draft").trim().toLowerCase();
    if (!ADMIN_PRODUCT_STATUSES.includes(status)) {
      fields.push({
        field: "status",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Status must be draft, published, or archived.",
      });
    } else {
      data.status = status;
    }
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted article fields.",
      fields,
    });
  }

  return data;
}

export function parseAdminVideoPayload(body, { isPartial = false } = {}) {
  assertObject(body, "Video details are required.");
  const fields = [];
  const data = {};

  if (!isPartial || body.title !== undefined) {
    const title = String(body.title || "").trim();
    if (title.length < 3 || title.length > 180) {
      fields.push({
        field: "title",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Video title must be 3–180 characters.",
      });
    } else {
      data.title = title;
    }
  }

  if (!isPartial || body.titleBn !== undefined) {
    data.titleBn = String(body.titleBn || "").trim().slice(0, 220);
  }

  if (!isPartial || body.slug !== undefined) {
    const slug = String(body.slug || "").trim().toLowerCase();
    if (!slug || slug.length > 120 || !SLUG_PATTERN.test(slug)) {
      fields.push({
        field: "slug",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Use lowercase letters, numbers, and hyphens only.",
      });
    } else {
      data.slug = slug;
    }
  }

  if (!isPartial || body.description !== undefined) {
    const description = String(body.description || "").trim();
    if (description.length < 10 || description.length > 2000) {
      fields.push({
        field: "description",
        code: description.length < 10 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
        message: "Description must be 10–2,000 characters.",
      });
    } else {
      data.description = description;
    }
  }

  if (!isPartial || body.category !== undefined) {
    const category = String(body.category || "").trim().toLowerCase();
    if (!VIDEO_CAT_SLUGS.has(category)) {
      fields.push({
        field: "category",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid video category.",
      });
    } else {
      data.category = category;
    }
  }

  if (!isPartial || body.format !== undefined) {
    const format = String(body.format || "landscape").trim().toLowerCase();
    if (!ALLOWED_VIDEO_FORMATS.includes(format)) {
      fields.push({
        field: "format",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Format must be landscape or short.",
      });
    } else {
      data.format = format;
    }
  }

  if (!isPartial || body.youtubeUrl !== undefined || body.youtubeId !== undefined) {
    const extracted = extractYouTubeId(body.youtubeUrl ?? body.youtubeId);
    if (!extracted) {
      fields.push({
        field: "youtubeUrl",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Enter a valid YouTube URL or 11-character video ID.",
      });
    } else {
      data.youtubeId = extracted;
    }
  }

  if (!isPartial || body.status !== undefined) {
    const status = String(body.status || "draft").trim().toLowerCase();
    if (!ADMIN_PRODUCT_STATUSES.includes(status)) {
      fields.push({
        field: "status",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Status must be draft, published, or archived.",
      });
    } else {
      data.status = status;
    }
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted video fields.",
      fields,
    });
  }

  return data;
}

export function parseAdminReviewModerationPayload(body) {
  assertObject(body, "Moderation status is required.");
  const status = String(body.status || "").trim().toLowerCase();
  if (!REVIEW_MODERATION_STATUSES.includes(status)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Status must be pending, approved, or rejected.",
      fields: [
        {
          field: "status",
          code: FIELD_ERROR_CODES.NOT_ALLOWED,
          message: "Select pending, approved, or rejected.",
        },
      ],
    });
  }
  return { status };
}

export function parseAdminComplaintUpdatePayload(body) {
  assertObject(body, "Complaint update details are required.");
  const fields = [];
  const updates = {};

  if (body.status !== undefined) {
    const status = String(body.status).trim().toLowerCase();
    if (!COMPLAINT_STATUSES.includes(status)) {
      fields.push({
        field: "status",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid complaint status.",
      });
    } else {
      updates.status = status;
    }
  }
  if (body.customerMessage !== undefined) {
    updates.customerMessage = String(body.customerMessage).trim().slice(0, 600);
  }
  if (body.internalNotes !== undefined) {
    updates.internalNotes = String(body.internalNotes).trim().slice(0, 2000);
  }

  if (Object.keys(updates).length === 0 && fields.length === 0) {
    fields.push({
      field: "body",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Provide at least one field to update.",
    });
  }
  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted complaint update fields.",
      fields,
    });
  }
  return updates;
}

export function parseAdminReturnUpdatePayload(body) {
  assertObject(body, "Return update details are required.");
  const fields = [];
  const updates = {};

  if (body.status !== undefined) {
    const status = String(body.status).trim().toLowerCase();
    if (!RETURN_STATUSES.includes(status)) {
      fields.push({
        field: "status",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid return status.",
      });
    } else {
      updates.status = status;
    }
  }
  if (body.customerMessage !== undefined) {
    updates.customerMessage = String(body.customerMessage).trim().slice(0, 600);
  }
  if (body.internalNotes !== undefined) {
    updates.internalNotes = String(body.internalNotes).trim().slice(0, 2000);
  }
  if (body.approvedRefundBdt !== undefined) {
    if (body.approvedRefundBdt === null || body.approvedRefundBdt === "") {
      updates.approvedRefundBdt = null;
    } else {
      const amount = Number(body.approvedRefundBdt);
      if (!Number.isFinite(amount) || amount < 0 || amount > 1000000) {
        fields.push({
          field: "approvedRefundBdt",
          code: FIELD_ERROR_CODES.OUT_OF_RANGE,
          message: "Refund amount must be between 0 and 1,000,000 BDT.",
        });
      } else {
        updates.approvedRefundBdt = Math.round(amount);
      }
    }
  }

  if (Object.keys(updates).length === 0 && fields.length === 0) {
    fields.push({
      field: "body",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Provide at least one field to update.",
    });
  }
  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted return update fields.",
      fields,
    });
  }
  return updates;
}

export function parseAdminContactUpdatePayload(body) {
  assertObject(body, "Contact status is required.");
  const status = String(body.status || "").trim().toLowerCase();
  if (!CONTACT_STATUSES.includes(status)) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Status must be new, in_progress, or resolved.",
      fields: [
        {
          field: "status",
          code: FIELD_ERROR_CODES.NOT_ALLOWED,
          message: "Select new, in_progress, or resolved.",
        },
      ],
    });
  }
  return { status };
}

export function toAdminOrder(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    orderNumber: String(doc.orderNumber || ""),
    status: doc.status || "Pending COD",
    paymentMethod: doc.paymentMethod || "COD",
    deliveryZone: doc.deliveryZone || "inside_dhaka",
    deliveryVerified: Boolean(doc.deliveryVerified),
    subtotalBdt: Number(doc.subtotalBdt || 0),
    deliveryFeeBdt: Number(doc.deliveryFeeBdt || 0),
    totalBdt: Number(doc.totalBdt || 0),
    itemCount: Array.isArray(doc.items)
      ? doc.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
      : 0,
    customerName: String(doc.customer?.name || ""),
    customerPhone: String(doc.customer?.phone || ""),
    customerCity: String(doc.customer?.city || ""),
    isDemo: Boolean(doc.isDemo),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

export function toAdminArticle(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    title: String(doc.title || ""),
    titleBn: doc.titleBn ? String(doc.titleBn) : "",
    excerpt: String(doc.excerpt || ""),
    category: doc.category || "parenting-tips",
    readingTimeMinutes: Number(doc.readingTimeMinutes || 4),
    coverImageUrl: doc.coverImageUrl || "",
    sections: Array.isArray(doc.sections) ? doc.sections : [],
    expertReviewed: Boolean(doc.expertReviewed),
    reviewerName: doc.reviewerName ? String(doc.reviewerName) : "",
    reviewerCredentials: doc.reviewerCredentials ? String(doc.reviewerCredentials) : "",
    reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt).toISOString() : null,
    status: doc.status || "draft",
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
  };
}

export function toAdminVideo(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    title: String(doc.title || ""),
    titleBn: doc.titleBn ? String(doc.titleBn) : "",
    description: String(doc.description || ""),
    category: doc.category || "demonstrations",
    format: doc.format || "landscape",
    youtubeId: String(doc.youtubeId || ""),
    status: doc.status || "draft",
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
  };
}

export function toAdminReview(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    productSlug: String(doc.productSlug || ""),
    reviewerName: String(doc.reviewerName || ""),
    rating: Number(doc.rating || 5),
    title: doc.title ? String(doc.title) : "",
    comment: String(doc.comment || ""),
    verifiedPurchase: Boolean(doc.verifiedPurchase),
    status: doc.status || "pending",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}

export function toAdminComplaint(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    referenceCode: String(doc.referenceCode || ""),
    orderNumber: doc.orderNumber ? String(doc.orderNumber) : "",
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    category: doc.category,
    subject: String(doc.subject || ""),
    description: String(doc.description || ""),
    status: doc.status || "submitted",
    customerMessage: String(doc.customerMessage || ""),
    internalNotes: String(doc.internalNotes || ""),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}

export function toAdminReturn(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    referenceCode: String(doc.referenceCode || ""),
    orderNumber: String(doc.orderNumber || ""),
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    reason: doc.reason,
    resolutionPreference: doc.resolutionPreference,
    itemDetails: String(doc.itemDetails || ""),
    status: doc.status || "submitted",
    eligibilityStatus: doc.eligibilityStatus || "pending_verification",
    customerMessage: String(doc.customerMessage || ""),
    approvedRefundBdt:
      typeof doc.approvedRefundBdt === "number" ? doc.approvedRefundBdt : null,
    internalNotes: String(doc.internalNotes || ""),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}

export function toAdminContact(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    referenceCode: String(doc.referenceCode || ""),
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    phone: doc.phone ? String(doc.phone) : "",
    subject: String(doc.subject || ""),
    message: String(doc.message || ""),
    status: doc.status || "new",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}
