/**
 * Shared JSDoc contracts for Slice 6 (Parents articles) and Slice 7 (Videos).
 */

/**
 * @typedef {"parenting-tips" | "newborn-care" | "baby-care" | "child-development" | "learning-activities" | "buying-guides"} ArticleCategorySlug
 */

/**
 * @typedef {{ heading?: string, text: string }} ArticleSection
 */

/**
 * @typedef {{
 *   id: string,
 *   slug: string,
 *   title: string,
 *   titleBn?: string,
 *   excerpt: string,
 *   category: ArticleCategorySlug,
 *   categoryLabel: string,
 *   readingTimeMinutes: number,
 *   coverImageUrl: string | null,
 *   coverImageAlt: string,
 *   publishedAt: string | null,
 *   isExpertReviewed: boolean,
 *   reviewer?: { name: string, credentials: string, reviewedAt: string } | null,
 *   isDemo?: boolean,
 * }} PublicArticleSummary
 */

/**
 * @typedef {PublicArticleSummary & {
 *   sections: ArticleSection[],
 *   relatedProductSlugs: string[],
 *   disclaimer?: string | null,
 * }} PublicArticleDetail
 */

/**
 * @typedef {"demonstrations" | "reviews" | "tutorials" | "showcases" | "parenting-guides"} VideoCategorySlug
 */

/**
 * @typedef {"landscape" | "short"} VideoFormat
 */

/**
 * @typedef {{
 *   id: string,
 *   slug: string,
 *   title: string,
 *   titleBn?: string,
 *   description: string,
 *   category: VideoCategorySlug,
 *   categoryLabel: string,
 *   format: VideoFormat,
 *   youtubeId: string,
 *   embedUrl: string,
 *   thumbnailUrl: string,
 *   durationSeconds: number | null,
 *   publishedAt: string | null,
 *   relatedProductSlugs: string[],
 *   isDemo?: boolean,
 * }} PublicVideo
 */
