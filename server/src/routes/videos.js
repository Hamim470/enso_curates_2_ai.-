import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendSuccess } from "../lib/response.js";
import { createVideoService } from "../services/videoService.js";

export function createVideoRouter({ videoService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = videoService || createVideoService(repository);

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Videos are temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.get("/videos", ensureReady, async (req, res, next) => {
    try {
      const result = await service.listVideos(req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.get("/videos/:slug", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getVideoBySlug(req.params.slug);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
