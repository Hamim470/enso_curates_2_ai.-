import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated, sendSuccess } from "../lib/response.js";
import { createReviewService } from "../services/reviewService.js";

const REVIEW_WINDOW_MS = 10 * 60 * 1000;
const REVIEW_MAX_PER_WINDOW = 5;

function createReviewRateLimiter() {
  const hits = new Map();
  return function reviewRateLimit(req, _res, next) {
    const key = String(req.ip || req.socket?.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < REVIEW_WINDOW_MS);
    if (recent.length >= REVIEW_MAX_PER_WINDOW) {
      next(
        new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message: "Too many review submissions. Please wait a few minutes before trying again.",
        }),
      );
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

export function createReviewRouter({ reviewService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = reviewService || createReviewService(repository);
  const rateLimit = createReviewRateLimiter();

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Reviews are temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.get("/reviews", ensureReady, async (req, res, next) => {
    try {
      const result = await service.listReviews(req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.post("/reviews", rateLimit, ensureReady, async (req, res, next) => {
    try {
      const result = await service.submitReview(req.body);
      sendCreated(res, result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
