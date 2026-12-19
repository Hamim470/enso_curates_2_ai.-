import express from "express";
import { STAFF_PERMISSIONS } from "../contracts/admin.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated, sendSuccess } from "../lib/response.js";
import { createRequireStaffAuth, requirePermission } from "../middleware/requireStaff.js";
import { createAdminService } from "../services/adminService.js";

const AUTH_WINDOW_MS = 10 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 8;

function createAuthRateLimiter() {
  const hits = new Map();
  return function authRateLimit(req, _res, next) {
    const key = String(req.ip || req.socket?.remoteAddress || "unknown");
    const now = Date.now();
    const recent = (hits.get(key) || []).filter((ts) => now - ts < AUTH_WINDOW_MS);
    if (recent.length >= AUTH_MAX_ATTEMPTS) {
      next(
        new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message: "Too many authentication attempts. Please wait a few minutes.",
        }),
      );
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 500) {
      for (const [entryKey, timestamps] of hits.entries()) {
        if (timestamps.every((ts) => now - ts >= AUTH_WINDOW_MS)) {
          hits.delete(entryKey);
        }
      }
    }
    next();
  };
}

/**
 * Creates Slice 12 (Staff Auth & RBAC) and Slice 13 (Admin Overview & Catalog Management) routes.
 */
export function createAdminRouter({ adminService, repository, isDatabaseReady, tokenSecret } = {}) {
  const router = express.Router();
  const service = adminService || createAdminService(repository, { tokenSecret });
  const requireStaff = createRequireStaffAuth(repository, { tokenSecret });
  const authRateLimit = createAuthRateLimiter();

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Admin service is temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  // Public auth status + rate-limited first-run setup & sign-in
  router.get("/auth/status", ensureReady, async (_req, res, next) => {
    try {
      const status = await service.getAuthStatus();
      sendSuccess(res, status);
    } catch (error) {
      next(error);
    }
  });

  router.post("/auth/setup", authRateLimit, ensureReady, async (req, res, next) => {
    try {
      const result = await service.setupInitialOwner(req.body);
      sendCreated(res, result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/auth/login", authRateLimit, ensureReady, async (req, res, next) => {
    try {
      const result = await service.loginStaff(req.body);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  // Protected staff endpoints below
  router.get("/auth/me", ensureReady, requireStaff, (req, res) => {
    sendSuccess(res, { staff: req.staff });
  });

  router.get(
    "/overview",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.ADMIN_OVERVIEW),
    async (_req, res, next) => {
      try {
        const overview = await service.getOverview();
        sendSuccess(res, overview);
      } catch (error) {
        next(error);
      }
    },
  );

  // Staff RBAC management (owner only)
  router.get(
    "/staff",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.STAFF_MANAGE),
    async (_req, res, next) => {
      try {
        const items = await service.listStaff();
        sendSuccess(res, { items });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/staff",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.STAFF_MANAGE),
    async (req, res, next) => {
      try {
        const staff = await service.createStaffAccount(req.body);
        sendCreated(res, staff);
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch(
    "/staff/:id",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.STAFF_MANAGE),
    async (req, res, next) => {
      try {
        const staff = await service.updateStaffAccount(req.params.id, req.body, req.staff);
        sendSuccess(res, staff);
      } catch (error) {
        next(error);
      }
    },
  );

  // Catalog management (Slice 13)
  router.get(
    "/products",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_READ),
    async (req, res, next) => {
      try {
        const result = await service.listProducts(req.query);
        sendSuccess(res, { items: result.items }, { pagination: result.pagination });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/products",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_WRITE),
    async (req, res, next) => {
      try {
        const product = await service.createProduct(req.body, req.staff);
        sendCreated(res, product);
      } catch (error) {
        next(error);
      }
    },
  );

  router.patch(
    "/products/:id",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_WRITE),
    async (req, res, next) => {
      try {
        const product = await service.updateProduct(req.params.id, req.body, req.staff);
        sendSuccess(res, product);
      } catch (error) {
        next(error);
      }
    },
  );

  router.delete(
    "/products/:id",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_PUBLISH),
    async (req, res, next) => {
      try {
        const product = await service.archiveProduct(req.params.id);
        sendSuccess(res, product);
      } catch (error) {
        next(error);
      }
    },
  );

  router.get(
    "/categories",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_READ),
    async (_req, res, next) => {
      try {
        const items = await service.listCategories();
        sendSuccess(res, { items });
      } catch (error) {
        next(error);
      }
    },
  );

  router.post(
    "/categories",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_WRITE),
    async (req, res, next) => {
      try {
        const category = await service.createCategory(req.body);
        sendCreated(res, category);
      } catch (error) {
        next(error);
      }
    },
  );

  router.get(
    "/collections",
    ensureReady,
    requireStaff,
    requirePermission(STAFF_PERMISSIONS.CATALOG_READ),
    async (_req, res, next) => {
      try {
        const items = await service.listCollections();
        sendSuccess(res, { items });
      } catch (error) {
        next(error);
      }
    },
  );

  return router;
}
