import {
  ADMIN_PRODUCT_STATUSES,
  CATALOG_SOURCES,
  STAFF_ROLES,
} from "../contracts/admin.js";
import {
  ALLOWED_COLLECTION_SLUGS,
  MAX_PRODUCT_IMAGES,
  MAX_SEARCH_LENGTH,
  parsePaginationQuery,
} from "./catalogValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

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

function isSafeImageUrl(url) {
  const value = String(url || "").trim();
  if (!value || value.length > 500) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function parseSetupPayload(body) {
  assertObject(body, "Account setup details are required.");
  const fields = [];
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const bootstrapPasscode = String(body.bootstrapPasscode || "");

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
      message: "Enter a valid staff email address.",
    });
  }
  if (password.length < 10 || password.length > 128) {
    fields.push({
      field: "password",
      code: password.length < 10 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
      message: "Password must be between 10 and 128 characters.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted setup fields.",
      fields,
    });
  }

  return { name, email, password, bootstrapPasscode };
}

export function parseLoginPayload(body) {
  assertObject(body, "Email and password are required.");
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const fields = [];

  if (!email || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address.",
    });
  }
  if (!password) {
    fields.push({
      field: "password",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Enter your password.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Enter your staff email and password.",
      fields,
    });
  }

  return { email, password };
}

export function parseCreateStaffPayload(body) {
  assertObject(body, "Staff account details are required.");
  const fields = [];
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const role = String(body.role || "").trim().toLowerCase();

  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "name",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Enter staff member name (2–120 characters).",
    });
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    fields.push({
      field: "email",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Enter a valid email address.",
    });
  }
  if (password.length < 10 || password.length > 128) {
    fields.push({
      field: "password",
      code: FIELD_ERROR_CODES.TOO_SHORT,
      message: "Temporary password must be 10–128 characters.",
    });
  }
  if (!STAFF_ROLES.includes(role)) {
    fields.push({
      field: "role",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid staff role.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted staff fields.",
      fields,
    });
  }

  return { name, email, password, role };
}

export function parseUpdateStaffPayload(body) {
  assertObject(body, "Staff update details are required.");
  const fields = [];
  const updates = {};

  if (body.role !== undefined) {
    const role = String(body.role).trim().toLowerCase();
    if (!STAFF_ROLES.includes(role)) {
      fields.push({
        field: "role",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select a valid staff role.",
      });
    } else {
      updates.role = role;
    }
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      fields.push({
        field: "isActive",
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Active flag must be true or false.",
      });
    } else {
      updates.isActive = body.isActive;
    }
  }

  if (Object.keys(updates).length === 0 && fields.length === 0) {
    fields.push({
      field: "body",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Provide role or active status to update.",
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

  return updates;
}

export function parseAdminProductListQuery(query = {}) {
  const fields = [];
  const q = query.q === undefined ? "" : String(query.q).trim();
  if (q.length > MAX_SEARCH_LENGTH) {
    fields.push({
      field: "q",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
    });
  }

  const rawStatus = query.status === undefined || query.status === "" ? "all" : String(query.status).trim().toLowerCase();
  if (rawStatus !== "all" && !ADMIN_PRODUCT_STATUSES.includes(rawStatus)) {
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

  return {
    q,
    status: rawStatus,
    ...parsePaginationQuery(query),
  };
}

export function parseAdminProductPayload(body, { isPartial = false } = {}) {
  assertObject(body, "Product details are required.");
  const fields = [];
  const data = {};

  if (!isPartial || body.name !== undefined) {
    const name = String(body.name || "").trim();
    if (name.length < 2 || name.length > 160) {
      fields.push({
        field: "name",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Product name must be 2–160 characters.",
      });
    } else {
      data.name = name;
    }
  }

  if (!isPartial || body.nameBn !== undefined) {
    data.nameBn = String(body.nameBn || "").trim().slice(0, 200);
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

  if (!isPartial || body.shortDescription !== undefined) {
    const shortDescription = String(body.shortDescription || "").trim();
    if (shortDescription.length < 10 || shortDescription.length > 400) {
      fields.push({
        field: "shortDescription",
        code: shortDescription.length < 10 ? FIELD_ERROR_CODES.TOO_SHORT : FIELD_ERROR_CODES.TOO_LONG,
        message: "Short description must be 10–400 characters.",
      });
    } else {
      data.shortDescription = shortDescription;
    }
  }

  if (!isPartial || body.description !== undefined) {
    data.description = String(body.description || "").trim().slice(0, 4000);
  }

  if (!isPartial || body.priceBdt !== undefined) {
    const priceBdt = Number(body.priceBdt);
    if (!Number.isFinite(priceBdt) || priceBdt < 0) {
      fields.push({
        field: "priceBdt",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: "Enter a non-negative BDT price.",
      });
    } else {
      data.priceBdt = Math.round(priceBdt);
    }
  }

  if (!isPartial || body.compareAtPriceBdt !== undefined) {
    if (body.compareAtPriceBdt === null || body.compareAtPriceBdt === "" || body.compareAtPriceBdt === undefined) {
      data.compareAtPriceBdt = null;
    } else {
      const compareAt = Number(body.compareAtPriceBdt);
      if (!Number.isFinite(compareAt) || compareAt < 0) {
        fields.push({
          field: "compareAtPriceBdt",
          code: FIELD_ERROR_CODES.OUT_OF_RANGE,
          message: "Compare-at price must be non-negative or blank.",
        });
      } else {
        data.compareAtPriceBdt = Math.round(compareAt);
      }
    }
  }

  if (!isPartial || body.categorySlug !== undefined) {
    const categorySlug = String(body.categorySlug || "").trim().toLowerCase();
    if (!categorySlug || !SLUG_PATTERN.test(categorySlug)) {
      fields.push({
        field: "categorySlug",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Provide a valid category slug.",
      });
    } else {
      data.categorySlug = categorySlug;
    }
  }

  if (!isPartial || body.categoryName !== undefined) {
    const categoryName = String(body.categoryName || "").trim();
    if (categoryName.length < 2 || categoryName.length > 120) {
      fields.push({
        field: "categoryName",
        code: FIELD_ERROR_CODES.REQUIRED,
        message: "Provide a category display name.",
      });
    } else {
      data.categoryName = categoryName;
    }
  }

  if (!isPartial || body.collections !== undefined) {
    const rawCols = Array.isArray(body.collections) ? body.collections : [];
    const normalizedCols = [];
    for (const col of rawCols) {
      const slug = String(col || "").trim().toLowerCase();
      if (!ALLOWED_COLLECTION_SLUGS.includes(slug)) {
        fields.push({
          field: "collections",
          code: FIELD_ERROR_CODES.NOT_ALLOWED,
          message: `Unsupported collection: ${slug || "(empty)"}.`,
        });
      } else if (!normalizedCols.includes(slug)) {
        normalizedCols.push(slug);
      }
    }
    data.collections = normalizedCols;
  }

  if (!isPartial || body.stockQuantity !== undefined) {
    const stock = Number(body.stockQuantity ?? 0);
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
      fields.push({
        field: "stockQuantity",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: "Stock quantity must be a whole number (0–100,000).",
      });
    } else {
      data.stockQuantity = stock;
    }
  }

  if (!isPartial || body.isAvailable !== undefined) {
    data.isAvailable = Boolean(body.isAvailable);
  }

  if (!isPartial || body.isCuratedBestSeller !== undefined) {
    data.isCuratedBestSeller = Boolean(body.isCuratedBestSeller);
  }

  if (!isPartial || body.offerLabel !== undefined) {
    const offer = String(body.offerLabel || "").trim();
    data.offerLabel = offer ? offer.slice(0, 60) : null;
  }

  if (!isPartial || body.catalogSource !== undefined) {
    const source = String(body.catalogSource || "owner_original").trim().toLowerCase();
    if (!CATALOG_SOURCES.includes(source)) {
      fields.push({
        field: "catalogSource",
        code: FIELD_ERROR_CODES.NOT_ALLOWED,
        message: "Select an approved catalog source.",
      });
    } else {
      data.catalogSource = source;
    }
  }

  if (!isPartial || body.sourceReference !== undefined) {
    data.sourceReference = String(body.sourceReference || "").trim().slice(0, 300);
  }

  if (!isPartial || body.sourceAuthorized !== undefined) {
    data.sourceAuthorized = body.sourceAuthorized === true;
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

  if (body.images !== undefined) {
    if (!Array.isArray(body.images) || body.images.length > MAX_PRODUCT_IMAGES) {
      fields.push({
        field: "images",
        code: FIELD_ERROR_CODES.OUT_OF_RANGE,
        message: `At most ${MAX_PRODUCT_IMAGES} product images are allowed.`,
      });
    } else {
      const cleaned = [];
      for (const img of body.images) {
        if (!img || !isSafeImageUrl(img.url)) {
          fields.push({
            field: "images",
            code: FIELD_ERROR_CODES.INVALID_FORMAT,
            message: "Image URLs must use https://, http://, or a relative path.",
          });
          break;
        }
        cleaned.push({
          url: String(img.url).trim(),
          publicId: String(img.publicId || `manual_${cleaned.length + 1}`).trim().slice(0, 250),
          alt: String(img.alt || data.name || "Product image").trim().slice(0, 200),
        });
      }
      data.images = cleaned;
    }
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted product fields.",
      fields,
    });
  }

  return data;
}

export function parseAdminCategoryPayload(body) {
  assertObject(body, "Category details are required.");
  const fields = [];
  const name = String(body.name || "").trim();
  const nameBn = String(body.nameBn || "").trim().slice(0, 160);
  const slug = String(body.slug || "").trim().toLowerCase();
  const description = String(body.description || "").trim().slice(0, 400);
  const status = String(body.status || "published").trim().toLowerCase();

  if (name.length < 2 || name.length > 120) {
    fields.push({
      field: "name",
      code: FIELD_ERROR_CODES.REQUIRED,
      message: "Category name must be 2–120 characters.",
    });
  }
  if (!slug || slug.length > 80 || !SLUG_PATTERN.test(slug)) {
    fields.push({
      field: "slug",
      code: FIELD_ERROR_CODES.INVALID_FORMAT,
      message: "Use lowercase letters, numbers, and hyphens only.",
    });
  }
  if (!ADMIN_PRODUCT_STATUSES.includes(status)) {
    fields.push({
      field: "status",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Invalid status value.",
    });
  }

  if (fields.length > 0) {
    throw new AppError({
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted category fields.",
      fields,
    });
  }

  return { name, nameBn, slug, description, status };
}

export function toAdminProduct(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    name: String(doc.name || ""),
    nameBn: doc.nameBn ? String(doc.nameBn) : "",
    shortDescription: String(doc.shortDescription || ""),
    description: doc.description ? String(doc.description) : "",
    priceBdt: Number(doc.priceBdt || 0),
    compareAtPriceBdt: doc.compareAtPriceBdt ? Number(doc.compareAtPriceBdt) : null,
    currency: "BDT",
    categorySlug: String(doc.categorySlug || ""),
    categoryName: String(doc.categoryName || ""),
    collections: Array.isArray(doc.collections) ? doc.collections.map(String) : [],
    images: Array.isArray(doc.images) ? doc.images : [],
    stockQuantity: Number(doc.stockQuantity || 0),
    isAvailable: Boolean(doc.isAvailable),
    isCuratedBestSeller: Boolean(doc.isCuratedBestSeller),
    offerLabel: doc.offerLabel ? String(doc.offerLabel) : null,
    status: doc.status || "draft",
    catalogSource: doc.catalogSource || "owner_original",
    sourceReference: doc.sourceReference ? String(doc.sourceReference) : "",
    sourceAuthorized: Boolean(doc.sourceAuthorized),
    approvedByAdminId: doc.approvedByAdminId ? String(doc.approvedByAdminId) : null,
    approvedAt: doc.approvedAt ? new Date(doc.approvedAt).toISOString() : null,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    isDemo: Boolean(doc.isDemo),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}
