import {
  normalizeContentSlug,
  parseVideoListQuery,
  toPublicVideo,
} from "../lib/contentValidation.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { buildPaginationMeta } from "../lib/response.js";

/**
 * Creates the Slice 7 video gallery service with injectable repository for testing.
 */
export function createVideoService(repository) {
  return {
    async listVideos(query = {}) {
      const params = parseVideoListQuery(query);
      const { items, total } = await repository.findPublishedVideos({
        category: params.category,
        format: params.format,
        q: params.q,
        skip: params.skip,
        limit: params.pageSize,
      });

      const visible = items
        .filter((item) => item && item.status === "published")
        .map(toPublicVideo)
        .filter(Boolean);

      return {
        data: visible,
        pagination: buildPaginationMeta({
          page: params.page,
          pageSize: params.pageSize,
          total,
        }),
      };
    },

    async getVideoBySlug(rawSlug) {
      const slug = normalizeContentSlug(rawSlug, "video");
      const doc = await repository.findPublishedVideoBySlug(slug);
      const video = doc && doc.status === "published" ? toPublicVideo(doc) : null;

      if (!video) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "The requested video was not found.",
        });
      }

      const relatedDocs =
        typeof repository.findRelatedPublishedVideos === "function"
          ? await repository.findRelatedPublishedVideos(doc, 3)
          : [];

      const relatedVideos = relatedDocs
        .filter((item) => item && item.status === "published" && item.slug !== doc.slug)
        .map(toPublicVideo)
        .filter(Boolean)
        .slice(0, 3);

      return { video, relatedVideos };
    },
  };
}
