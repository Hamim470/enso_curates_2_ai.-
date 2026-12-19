import { MAX_SEARCH_LENGTH, parsePaginationQuery } from "./catalogValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "./errors.js";

export const ARTICLE_CATEGORIES = Object.freeze([
  { slug: "parenting-tips", label: "Parenting Tips", labelBn: "অভিভাবকত্বের টিপস" },
  { slug: "newborn-care", label: "Newborn Care", labelBn: "নবজাতকের যত্ন" },
  { slug: "baby-care", label: "Baby Care", labelBn: "শিশুর যত্ন" },
  { slug: "child-development", label: "Child Development", labelBn: "শিশুর বিকাশ" },
  { slug: "learning-activities", label: "Learning Activities", labelBn: "শেখার কার্যক্রম" },
  { slug: "buying-guides", label: "Buying Guides", labelBn: "কেনার গাইড" },
]);

export const VIDEO_CATEGORIES = Object.freeze([
  { slug: "demonstrations", label: "Demonstrations", labelBn: "পণ্যের ব্যবহার" },
  { slug: "reviews", label: "Reviews", labelBn: "রিভিউ" },
  { slug: "tutorials", label: "Tutorials", labelBn: "টিউটোরিয়াল" },
  { slug: "showcases", label: "Showcases", labelBn: "কালেকশন প্রদর্শনী" },
  { slug: "parenting-guides", label: "Parenting Guides", labelBn: "অভিভাবক গাইড" },
]);

export const ALLOWED_VIDEO_FORMATS = Object.freeze(["landscape", "short"]);

const ARTICLE_CATEGORY_MAP = new Map(ARTICLE_CATEGORIES.map((c) => [c.slug, c.label]));
const VIDEO_CATEGORY_MAP = new Map(VIDEO_CATEGORIES.map((c) => [c.slug, c.label]));
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Safely validates an 11-char YouTube ID or extracts one from an official YouTube URL.
 * Rejects non-YouTube domains and unsafe URL schemes.
 *
 * @param {unknown} input
 * @returns {string | null}
 */
export function extractYouTubeId(input) {
  const value = String(input || "").trim();
  if (!value) return null;
  if (YOUTUBE_ID_PATTERN.test(value)) return value;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "").replace(/^m\./, "");

    if (host === "youtu.be") {
      const candidate = url.pathname.replace(/^\/+/, "").split("/")[0];
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
    }

    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const vParam = url.searchParams.get("v");
      if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) return vParam;

      const match = url.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
      if (match) return match[1];
    }
    return null;
  } catch {
    return null;
  }
}

export function normalizeContentSlug(rawSlug, resourceName = "item") {
  const slug = String(rawSlug || "").trim().toLowerCase();
  if (!slug || slug.length > 120 || !SLUG_PATTERN.test(slug)) {
    throw new AppError({
      status: 404,
      code: ERROR_CODES.NOT_FOUND,
      message: `The requested ${resourceName} was not found.`,
    });
  }
  return slug;
}

export function parseArticleListQuery(query = {}) {
  const fields = [];
  const rawCategory = query.category === undefined ? "" : String(query.category).trim().toLowerCase();
  if (rawCategory && !ARTICLE_CATEGORY_MAP.has(rawCategory)) {
    fields.push({
      field: "category",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid article category.",
    });
  }

  const q = query.q === undefined ? "" : String(query.q).trim();
  if (q.length > MAX_SEARCH_LENGTH) {
    fields.push({
      field: "q",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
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

  const pagination = parsePaginationQuery(query);
  return { category: rawCategory, q, ...pagination };
}

export function parseVideoListQuery(query = {}) {
  const fields = [];
  const rawCategory = query.category === undefined ? "" : String(query.category).trim().toLowerCase();
  if (rawCategory && !VIDEO_CATEGORY_MAP.has(rawCategory)) {
    fields.push({
      field: "category",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid video category.",
    });
  }

  const rawFormat = query.format === undefined ? "" : String(query.format).trim().toLowerCase();
  if (rawFormat && !ALLOWED_VIDEO_FORMATS.includes(rawFormat)) {
    fields.push({
      field: "format",
      code: FIELD_ERROR_CODES.NOT_ALLOWED,
      message: "Select a valid video format.",
    });
  }

  const q = query.q === undefined ? "" : String(query.q).trim();
  if (q.length > MAX_SEARCH_LENGTH) {
    fields.push({
      field: "q",
      code: FIELD_ERROR_CODES.TOO_LONG,
      message: `Search query must be ${MAX_SEARCH_LENGTH} characters or fewer.`,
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

  const pagination = parsePaginationQuery(query);
  return { category: rawCategory, format: rawFormat, q, ...pagination };
}

function resolveVerifiedReviewer(doc) {
  const name = typeof doc.reviewerName === "string" ? doc.reviewerName.trim() : "";
  const credentials = typeof doc.reviewerCredentials === "string" ? doc.reviewerCredentials.trim() : "";
  const reviewedAt = doc.reviewedAt ? new Date(doc.reviewedAt) : null;

  if (
    doc.expertReviewed === true &&
    name.length > 0 &&
    credentials.length > 0 &&
    reviewedAt &&
    !Number.isNaN(reviewedAt.getTime())
  ) {
    return {
      isExpertReviewed: true,
      reviewer: {
        name,
        credentials,
        reviewedAt: reviewedAt.toISOString(),
      },
    };
  }

  return { isExpertReviewed: false, reviewer: null };
}

function sanitizeImageUrl(url) {
  const value = String(url || "").trim();
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

/**
 * Strips internal editorial metadata and exposes Expert-reviewed ONLY when verified.
 *
 * @param {any} doc
 * @returns {import("../contracts/content.js").PublicArticleSummary}
 */
export function toPublicArticleSummary(doc) {
  const category = String(doc.category || "parenting-tips");
  const { isExpertReviewed, reviewer } = resolveVerifiedReviewer(doc);

  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    title: String(doc.title || ""),
    titleBn: doc.titleBn ? String(doc.titleBn) : "",
    excerpt: String(doc.excerpt || ""),
    category: /** @type {import("../contracts/content.js").ArticleCategorySlug} */ (category),
    categoryLabel: ARTICLE_CATEGORY_MAP.get(category) || "Parenting Tips",
    readingTimeMinutes: Math.max(1, Math.min(60, Math.floor(Number(doc.readingTimeMinutes || 4)))),
    coverImageUrl: sanitizeImageUrl(doc.coverImageUrl),
    coverImageAlt: String(doc.coverImageAlt || doc.title || "Article cover"),
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    isExpertReviewed,
    reviewer,
    ...(doc.isDemo ? { isDemo: true } : {}),
  };
}

/**
 * Shapes a safe public article detail DTO with plain-text sections (no raw HTML).
 *
 * @param {any} doc
 * @returns {import("../contracts/content.js").PublicArticleDetail}
 */
export function toPublicArticleDetail(doc) {
  const summary = toPublicArticleSummary(doc);
  const sections = Array.isArray(doc.sections)
    ? doc.sections
        .filter((s) => s && typeof s.text === "string" && s.text.trim())
        .slice(0, 20)
        .map((s) => ({
          ...(s.heading && String(s.heading).trim() ? { heading: String(s.heading).trim() } : {}),
          text: String(s.text).trim(),
        }))
    : [];

  const relatedProductSlugs = Array.isArray(doc.relatedProductSlugs)
    ? doc.relatedProductSlugs
        .map((s) => String(s || "").trim().toLowerCase())
        .filter((s) => SLUG_PATTERN.test(s))
        .slice(0, 6)
    : [];

  return {
    ...summary,
    sections,
    relatedProductSlugs,
    disclaimer: doc.disclaimer ? String(doc.disclaimer).trim() : null,
  };
}

/**
 * Shapes a safe public video DTO using strictly validated privacy-enhanced YouTube embed URLs.
 *
 * @param {any} doc
 * @returns {import("../contracts/content.js").PublicVideo | null}
 */
export function toPublicVideo(doc) {
  const youtubeId = extractYouTubeId(doc.youtubeId || doc.youtubeUrl);
  if (!youtubeId) return null;

  const category = String(doc.category || "demonstrations");
  const format = doc.format === "short" ? "short" : "landscape";
  const relatedProductSlugs = Array.isArray(doc.relatedProductSlugs)
    ? doc.relatedProductSlugs
        .map((s) => String(s || "").trim().toLowerCase())
        .filter((s) => SLUG_PATTERN.test(s))
        .slice(0, 6)
    : [];

  return {
    id: String(doc._id || doc.id || ""),
    slug: String(doc.slug || ""),
    title: String(doc.title || ""),
    titleBn: doc.titleBn ? String(doc.titleBn) : "",
    description: String(doc.description || ""),
    category: /** @type {import("../contracts/content.js").VideoCategorySlug} */ (category),
    categoryLabel: VIDEO_CATEGORY_MAP.get(category) || "Demonstrations",
    format,
    youtubeId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0`,
    thumbnailUrl: sanitizeImageUrl(doc.thumbnailUrl) || `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    durationSeconds:
      typeof doc.durationSeconds === "number" && doc.durationSeconds > 0
        ? Math.floor(doc.durationSeconds)
        : null,
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : null,
    relatedProductSlugs,
    ...(doc.isDemo ? { isDemo: true } : {}),
  };
}
