import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendSuccess } from "../lib/response.js";
import { createArticleService } from "../services/articleService.js";

export function createArticleRouter({ articleService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = articleService || createArticleService(repository);

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Articles are temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.get("/articles", ensureReady, async (req, res, next) => {
    try {
      const result = await service.listArticles(req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.get("/articles/:slug", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getArticleBySlug(req.params.slug);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
