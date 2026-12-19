import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated } from "../lib/response.js";
import { createOrderService } from "../services/orderService.js";

const ORDER_RATE_WINDOW_MS = 10 * 60 * 1000;
const ORDER_RATE_MAX = 10;

/**
 * Lightweight per-IP sliding window limiter protecting MongoDB Atlas Free storage
 * from automated order-submission spam.
 */
function createRateLimiter({ windowMs = ORDER_RATE_WINDOW_MS, max = ORDER_RATE_MAX } = {}) {
  const hits = new Map();

  return function orderRateLimit(req, _res, next) {
    const key = String(req.ip || req.socket?.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      next(
        new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message: "Too many order attempts. Please wait a few minutes and try again.",
        }),
      );
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 500) {
      for (const [entryKey, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= windowMs)) {
          hits.delete(entryKey);
        }
      }
    }
    next();
  };
}

/**
 * Creates Slice 5 order routes (COD & Contact-to-Order only in the free build).
 *
 * @param {{
 *   orderService?: ReturnType<typeof createOrderService>,
 *   repository?: Parameters<typeof createOrderService>[0],
 *   isDatabaseReady?: () => boolean,
 * }} options
 */
export function createOrderRouter({ orderService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = orderService || createOrderService(repository);
  const rateLimit = createRateLimiter();

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Ordering is temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.post("/orders", rateLimit, ensureReady, async (req, res, next) => {
    try {
      const confirmation = await service.createOrder(req.body);
      sendCreated(res, confirmation);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
