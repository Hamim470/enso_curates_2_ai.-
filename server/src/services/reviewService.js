import {
  parseCreateReviewPayload,
  parseReviewListQuery,
  toPublicReview,
} from "../lib/trustValidation.js";
import { buildPaginationMeta } from "../lib/response.js";

/**
 * Slice 8 Review service:
 * - Public reads return approved reviews only.
 * - New submissions ALWAYS enter "pending" moderation queue.
 * - verifiedPurchase is derived strictly from qualifying non-demo Paid/Delivered orders.
 */
export function createReviewService(repository) {
  return {
    async listReviews(query = {}) {
      const params = parseReviewListQuery(query);
      const { items, total, summary } = await repository.findApprovedReviews({
        productSlug: params.productSlug,
        rating: params.rating,
        verifiedOnly: params.verifiedOnly,
        skip: params.skip,
        limit: params.pageSize,
      });

      const visible = items
        .filter((item) => item && item.status === "approved")
        .map(toPublicReview);

      return {
        data: {
          summary: summary || {
            averageRating: null,
            totalReviews: 0,
            verifiedCount: 0,
          },
          items: visible,
        },
        pagination: buildPaginationMeta({
          page: params.page,
          pageSize: params.pageSize,
          total,
        }),
      };
    },

    async submitReview(rawPayload) {
      const input = parseCreateReviewPayload(rawPayload);

      // Verify purchase strictly on the server; client flags are completely ignored.
      let verifiedPurchase = false;
      if (
        input.orderNumber &&
        typeof repository.findQualifyingOrderForReview === "function"
      ) {
        const matched = await repository.findQualifyingOrderForReview({
          orderNumber: input.orderNumber,
          productSlug: input.productSlug,
          reviewerEmail: input.reviewerEmail,
        });
        verifiedPurchase = Boolean(matched);
      }

      const saved = await repository.createReview({
        productSlug: input.productSlug,
        reviewerName: input.reviewerName,
        reviewerEmail: input.reviewerEmail,
        orderNumberRef: input.orderNumber,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        verifiedPurchase,
        status: "pending",
        publishedAt: null,
        isDemo: false,
      });

      return {
        id: String(saved._id || saved.id || ""),
        status: "pending",
        verifiedPurchase,
        message: verifiedPurchase
          ? "Thank you. Your verified review has been submitted for staff moderation before appearing publicly."
          : "Thank you. Your review has been submitted for staff moderation before appearing publicly.",
      };
    },
  };
}
