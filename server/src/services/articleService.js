import {
  normalizeContentSlug,
  parseArticleListQuery,
  toPublicArticleDetail,
  toPublicArticleSummary,
} from "../lib/contentValidation.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { buildPaginationMeta } from "../lib/response.js";

/**
 * Creates the Slice 6 Parents article service with injectable repository for testing.
 */
export function createArticleService(repository) {
  return {
    async listArticles(query = {}) {
      const params = parseArticleListQuery(query);
      const { items, total } = await repository.findPublishedArticles({
        category: params.category,
        q: params.q,
        skip: params.skip,
        limit: params.pageSize,
      });

      return {
        data: items
          .filter((item) => item && item.status === "published")
          .map(toPublicArticleSummary),
        pagination: buildPaginationMeta({
          page: params.page,
          pageSize: params.pageSize,
          total,
        }),
      };
    },

    async getArticleBySlug(rawSlug) {
      const slug = normalizeContentSlug(rawSlug, "article");
      const doc = await repository.findPublishedArticleBySlug(slug);
      if (!doc || doc.status !== "published") {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "The requested article was not found.",
        });
      }

      const relatedDocs =
        typeof repository.findRelatedPublishedArticles === "function"
          ? await repository.findRelatedPublishedArticles(doc, 3)
          : [];

      return {
        article: toPublicArticleDetail(doc),
        relatedArticles: relatedDocs
          .filter((item) => item && item.status === "published" && item.slug !== doc.slug)
          .slice(0, 3)
          .map(toPublicArticleSummary),
      };
    },
  };
}
