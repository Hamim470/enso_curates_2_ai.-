import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated, sendSuccess } from "../lib/response.js";
import { createSupportService } from "../services/supportService.js";

const WINDOW_MS = 10 * 60 * 1000;

function createRateLimiter({ max, message }) {
  const hits = new Map();

  return function rateLimit(req, _res, next) {
    const key = String(req.ip || req.socket?.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < WINDOW_MS);

    if (recent.length >= max) {
      next(
        new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message,
        }),
      );
      return;
    }

    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 500) {
      for (const [entryKey, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= WINDOW_MS)) {
          hits.delete(entryKey);
        }
      }
    }
    next();
  };
}

function extractBearerToken(req) {
  const auth = req.headers?.authorization || "";
  if (typeof auth !== "string" || !auth.startsWith("Bearer ")) {
    return "";
  }
  return auth.slice("Bearer ".length).trim();
}

/**
 * Creates Slice 9 (Complaints + Email OTP) and Slice 10 (Returns & Refunds) routes.
 */
export function createSupportRouter({ supportService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = supportService || createSupportService(repository);

  const complaintSubmitLimit = createRateLimiter({
    max: 5,
    message: "Too many complaint submissions. Please wait a few minutes and try again.",
  });
  const returnSubmitLimit = createRateLimiter({
    max: 5,
    message: "Too many return request submissions. Please wait a few minutes and try again.",
  });
  const otpRequestLimit = createRateLimiter({
    max: 6,
    message: "Too many verification code requests. Please wait a few minutes and try again.",
  });
  const otpVerifyLimit = createRateLimiter({
    max: 12,
    message: "Too many verification attempts. Please wait a few minutes and try again.",
  });

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Support services are temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  // Slice 10 public policy summary
  router.get("/returns/policy", (_req, res) => {
    sendSuccess(res, service.getReturnPolicy());
  });

  // Slice 9 complaint submission + protected status lookup
  router.post("/complaints", complaintSubmitLimit, ensureReady, async (req, res, next) => {
    try {
      const confirmation = await service.submitComplaint(req.body);
      sendCreated(res, confirmation);
    } catch (error) {
      next(error);
    }
  });

  router.get("/complaints/:referenceCode", ensureReady, async (req, res, next) => {
    try {
      const data = await service.getPrivateComplaint(
        req.params.referenceCode,
        extractBearerToken(req),
      );
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  });

  // Slice 10 return request submission + protected status lookup
  router.post("/returns", returnSubmitLimit, ensureReady, async (req, res, next) => {
    try {
      const confirmation = await service.submitReturnRequest(req.body);
      sendCreated(res, confirmation);
    } catch (error) {
      next(error);
    }
  });

  router.get("/returns/:referenceCode", ensureReady, async (req, res, next) => {
    try {
      const data = await service.getPrivateReturn(
        req.params.referenceCode,
        extractBearerToken(req),
      );
      sendSuccess(res, data);
    } catch (error) {
      next(error);
    }
  });

  // Shared Email OTP request & verify endpoints (for private complaint/return status lookup)
  router.post("/support-otp/request", otpRequestLimit, ensureReady, async (req, res, next) => {
    try {
      const result = await service.requestSupportOtp(req.body);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/support-otp/verify", otpVerifyLimit, ensureReady, async (req, res, next) => {
    try {
      const result = await service.verifySupportOtp(req.body);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
