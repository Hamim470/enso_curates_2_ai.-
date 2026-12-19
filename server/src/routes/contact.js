import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated } from "../lib/response.js";
import { createContactService } from "../services/contactService.js";

const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_PER_WINDOW = 5;

function createContactRateLimiter() {
  const hits = new Map();
  return function contactRateLimit(req, _res, next) {
    const key = String(req.ip || req.socket?.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < CONTACT_WINDOW_MS);
    if (recent.length >= CONTACT_MAX_PER_WINDOW) {
      next(
        new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message: "Too many messages sent. Please wait a few minutes and try again.",
        }),
      );
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 500) {
      for (const [entryKey, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= CONTACT_WINDOW_MS)) {
          hits.delete(entryKey);
        }
      }
    }
    next();
  };
}

export function createContactRouter({ contactService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = contactService || createContactService(repository);
  const rateLimit = createContactRateLimiter();

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Contact form is temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.post("/contact", rateLimit, ensureReady, async (req, res, next) => {
    try {
      const confirmation = await service.submitMessage(req.body);
      sendCreated(res, confirmation);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
