import {
  ADMIN_PRODUCT_STATUSES,
  CONTACT_STATUSES,
  ORDER_STATUSES,
  REVIEW_MODERATION_STATUSES,
  STAFF_PERMISSIONS,
} from "../contracts/admin.js";
import { COMPLAINT_STATUSES, RETURN_STATUSES } from "../contracts/support.js";
import { hasPermission } from "../lib/adminAuth.js";
import {
  parseAdminArticlePayload,
  parseAdminComplaintUpdatePayload,
  parseAdminContactUpdatePayload,
  parseAdminOrderUpdatePayload,
  parseAdminReturnUpdatePayload,
  parseAdminReviewModerationPayload,
  parseAdminVideoPayload,
  parseStatusListQuery,
  toAdminArticle,
  toAdminComplaint,
  toAdminContact,
  toAdminOrder,
  toAdminReturn,
  toAdminReview,
  toAdminVideo,
} from "../lib/adminOpsValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "../lib/errors.js";
import { buildPaginationMeta } from "../lib/response.js";

export function createAdminOpsService(repository, { now = () => new Date() } = {}) {
  function assertContentPublish(actor, status) {
    if (status === "published" && !hasPermission(actor.role, STAFF_PERMISSIONS.CONTENT_PUBLISH)) {
      throw new AppError({
        status: 403,
        code: ERROR_CODES.FORBIDDEN,
        message: "Only an admin or owner can publish content. Save as draft for review.",
      });
    }
  }

  function assertVerifiedReviewer(merged) {
    if (merged.expertReviewed !== true) return;
    if (
      !String(merged.reviewerName || "").trim() ||
      !String(merged.reviewerCredentials || "").trim() ||
      !merged.reviewedAt
    ) {
      throw new AppError({
        status: 422,
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Expert-reviewed articles require reviewer name, credentials, and review date.",
        fields: [
          {
            field: "reviewerName",
            code: FIELD_ERROR_CODES.REQUIRED,
            message: "Provide verified reviewer name, credentials, and date.",
          },
        ],
      });
    }
  }

  return {
    // Slice 14: Orders
    async listOrders(rawQuery) {
      const query = parseStatusListQuery(rawQuery, ORDER_STATUSES);
      const { items, total } = await repository.listOrders(query);
      return {
        items: items.map(toAdminOrder),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async updateOrder(id, body) {
      const updates = parseAdminOrderUpdatePayload(body);
      const existing = await repository.findOrderById(id);
      if (!existing) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Order not found." });
      }
      if (updates.status === "Delivered" && updates.deliveryVerified === undefined) {
        updates.deliveryVerified = true;
      }
      const updated = await repository.updateOrderById(id, updates);
      return toAdminOrder(updated);
    },

    // Slice 15: Articles CMS
    async listArticles(rawQuery) {
      const query = parseStatusListQuery(rawQuery, ADMIN_PRODUCT_STATUSES);
      const { items, total } = await repository.listArticles(query);
      return {
        items: items.map(toAdminArticle),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async createArticle(body, actor) {
      const data = parseAdminArticlePayload(body, { isPartial: false });
      assertContentPublish(actor, data.status);
      assertVerifiedReviewer(data);

      const exists = await repository.findArticleBySlug(data.slug);
      if (exists) {
        throw new AppError({
          status: 409,
          code: ERROR_CODES.CONFLICT,
          message: "An article with this slug already exists.",
        });
      }

      const when = now();
      const created = await repository.createArticle({
        ...data,
        isDemo: false,
        approvedByAdminId: data.status === "published" ? String(actor.id) : null,
        publishedAt: data.status === "published" ? when : null,
      });
      return toAdminArticle(created);
    },

    async updateArticle(id, body, actor) {
      const existing = await repository.findArticleById(id);
      if (!existing) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Article not found." });
      }
      const patch = parseAdminArticlePayload(body, { isPartial: true });
      const merged = { ...existing, ...patch };
      assertContentPublish(actor, merged.status);
      assertVerifiedReviewer(merged);

      const updates = { ...patch };
      if (merged.status === "published" && existing.status !== "published") {
        updates.approvedByAdminId = String(actor.id);
        updates.publishedAt = existing.publishedAt || now();
      }
      const updated = await repository.updateArticleById(id, updates);
      return toAdminArticle(updated);
    },

    // Slice 15: Videos CMS
    async listVideos(rawQuery) {
      const query = parseStatusListQuery(rawQuery, ADMIN_PRODUCT_STATUSES);
      const { items, total } = await repository.listVideos(query);
      return {
        items: items.map(toAdminVideo),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async createVideo(body, actor) {
      const data = parseAdminVideoPayload(body, { isPartial: false });
      assertContentPublish(actor, data.status);

      const exists = await repository.findVideoBySlug(data.slug);
      if (exists) {
        throw new AppError({
          status: 409,
          code: ERROR_CODES.CONFLICT,
          message: "A video with this slug already exists.",
        });
      }

      const when = now();
      const created = await repository.createVideo({
        ...data,
        isDemo: false,
        approvedByAdminId: data.status === "published" ? String(actor.id) : null,
        publishedAt: data.status === "published" ? when : null,
      });
      return toAdminVideo(created);
    },

    async updateVideo(id, body, actor) {
      const existing = await repository.findVideoById(id);
      if (!existing) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Video not found." });
      }
      const patch = parseAdminVideoPayload(body, { isPartial: true });
      const nextStatus = patch.status !== undefined ? patch.status : existing.status;
      assertContentPublish(actor, nextStatus);

      const updates = { ...patch };
      if (nextStatus === "published" && existing.status !== "published") {
        updates.approvedByAdminId = String(actor.id);
        updates.publishedAt = existing.publishedAt || now();
      }
      const updated = await repository.updateVideoById(id, updates);
      return toAdminVideo(updated);
    },

    // Slice 16: Reviews, Complaints, Returns & Contact Inbox
    async listReviews(rawQuery) {
      const query = parseStatusListQuery(rawQuery, REVIEW_MODERATION_STATUSES);
      const { items, total } = await repository.listReviews(query);
      return {
        items: items.map(toAdminReview),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async moderateReview(id, body, actor) {
      // Strictly ignores any client-supplied verifiedPurchase flag.
      const { status } = parseAdminReviewModerationPayload(body);
      const updates = {
        status,
        moderatedByAdminId: String(actor.id),
        publishedAt: status === "approved" ? now() : null,
      };
      const updated = await repository.updateReviewById(id, updates);
      if (!updated) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Review not found." });
      }
      return toAdminReview(updated);
    },

    async listComplaints(rawQuery) {
      const query = parseStatusListQuery(rawQuery, COMPLAINT_STATUSES);
      const { items, total } = await repository.listComplaints(query);
      return {
        items: items.map(toAdminComplaint),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async updateComplaint(id, body) {
      const updates = parseAdminComplaintUpdatePayload(body);
      const updated = await repository.updateComplaintById(id, updates);
      if (!updated) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Complaint not found." });
      }
      return toAdminComplaint(updated);
    },

    async listReturns(rawQuery) {
      const query = parseStatusListQuery(rawQuery, RETURN_STATUSES);
      const { items, total } = await repository.listReturns(query);
      return {
        items: items.map(toAdminReturn),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async updateReturn(id, body) {
      const updates = parseAdminReturnUpdatePayload(body);
      const updated = await repository.updateReturnById(id, updates);
      if (!updated) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Return request not found." });
      }
      return toAdminReturn(updated);
    },

    async listContactMessages(rawQuery) {
      const query = parseStatusListQuery(rawQuery, CONTACT_STATUSES);
      const { items, total } = await repository.listContactMessages(query);
      return {
        items: items.map(toAdminContact),
        pagination: buildPaginationMeta({ page: query.page, pageSize: query.pageSize, total }),
      };
    },

    async updateContactMessage(id, body) {
      const updates = parseAdminContactUpdatePayload(body);
      const updated = await repository.updateContactById(id, updates);
      if (!updated) {
        throw new AppError({ status: 404, code: ERROR_CODES.NOT_FOUND, message: "Message not found." });
      }
      return toAdminContact(updated);
    },
  };
}
