/**
 * Shared JSDoc contracts for Slice 8 (Customer reviews) and Slice 11 (Contact inquiries).
 */

/**
 * @typedef {{
 *   id: string,
 *   productSlug: string,
 *   reviewerName: string,
 *   rating: number,
 *   title: string,
 *   comment: string,
 *   verifiedPurchase: boolean,
 *   publishedAt: string | null,
 *   isDemo?: boolean,
 * }} PublicReview
 */

/**
 * @typedef {{
 *   averageRating: number | null,
 *   totalReviews: number,
 *   verifiedCount: number,
 * }} ReviewSummary
 */

/**
 * @typedef {{
 *   referenceCode: string,
 *   status: "new",
 *   message: string,
 *   createdAt: string,
 * }} ContactConfirmation
 */
