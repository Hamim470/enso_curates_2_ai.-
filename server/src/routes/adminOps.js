import express from "express";
import { STAFF_PERMISSIONS } from "../contracts/admin.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendCreated, sendSuccess } from "../lib/response.js";
import { createRequireStaffAuth, requirePermission } from "../middleware/requireStaff.js";
import { createAdminOpsService } from "../services/adminOpsService.js";

/**
 * Creates RBAC-protected routes for Slice 14 (Orders), Slice 15 (Articles & Videos CMS),
 * and Slice 16 (Reviews, Complaints, Returns & Contact Inbox).
 */
export function createAdminOpsRouter({
  opsService,
  repository,
  staffRepository,
  isDatabaseReady,
  tokenSecret,
} = {}) {
  const router = express.Router();
  const service = opsService || createAdminOpsService(repository);
  const requireStaff = createRequireStaffAuth(staffRepository, { tokenSecret });

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Admin operations are temporarily unavailable.",
        }),
      );
      return;
    }
    next();
  }

  // Slice 14: Orders
  router.get("/orders", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.ORDERS_READ), async (req, res, next) => {
    try {
      const result = await service.listOrders(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.patch("/orders/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.ORDERS_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateOrder(req.params.id, req.body));
    } catch (err) { next(err); }
  });

  // Slice 15: Articles & Videos CMS
  router.get("/articles", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_READ), async (req, res, next) => {
    try {
      const result = await service.listArticles(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.post("/articles", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_WRITE), async (req, res, next) => {
    try {
      sendCreated(res, await service.createArticle(req.body, req.staff));
    } catch (err) { next(err); }
  });

  router.patch("/articles/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateArticle(req.params.id, req.body, req.staff));
    } catch (err) { next(err); }
  });

  router.get("/videos", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_READ), async (req, res, next) => {
    try {
      const result = await service.listVideos(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.post("/videos", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_WRITE), async (req, res, next) => {
    try {
      sendCreated(res, await service.createVideo(req.body, req.staff));
    } catch (err) { next(err); }
  });

  router.patch("/videos/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.CONTENT_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateVideo(req.params.id, req.body, req.staff));
    } catch (err) { next(err); }
  });

  // Slice 16: Moderation & Support Queues
  router.get("/reviews", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_READ), async (req, res, next) => {
    try {
      const result = await service.listReviews(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.patch("/reviews/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.moderateReview(req.params.id, req.body, req.staff));
    } catch (err) { next(err); }
  });

  router.get("/complaints", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_READ), async (req, res, next) => {
    try {
      const result = await service.listComplaints(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.patch("/complaints/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateComplaint(req.params.id, req.body));
    } catch (err) { next(err); }
  });

  router.get("/returns", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_READ), async (req, res, next) => {
    try {
      const result = await service.listReturns(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.patch("/returns/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateReturn(req.params.id, req.body));
    } catch (err) { next(err); }
  });

  router.get("/contact-messages", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_READ), async (req, res, next) => {
    try {
      const result = await service.listContactMessages(req.query);
      sendSuccess(res, { items: result.items }, { pagination: result.pagination });
    } catch (err) { next(err); }
  });

  router.patch("/contact-messages/:id", ensureReady, requireStaff, requirePermission(STAFF_PERMISSIONS.MODERATION_WRITE), async (req, res, next) => {
    try {
      sendSuccess(res, await service.updateContactMessage(req.params.id, req.body));
    } catch (err) { next(err); }
  });

  return router;
}
