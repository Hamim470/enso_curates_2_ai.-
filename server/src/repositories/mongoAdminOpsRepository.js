import { Article } from "../models/Article.js";
import { Complaint } from "../models/Complaint.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { Order } from "../models/Order.js";
import { ReturnRequest } from "../models/ReturnRequest.js";
import { Review } from "../models/Review.js";
import { Video } from "../models/Video.js";
import { escapeRegex } from "../lib/catalogValidation.js";

export const mongoAdminOpsRepository = {
  // Slice 14: Orders
  async listOrders({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ orderNumber: rx }, { "customer.name": rx }, { "customer.phone": rx }];
    }
    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
      Order.countDocuments(filter),
    ]);
    return { items, total };
  },

  findOrderById(id) {
    return Order.findById(id).lean();
  },

  updateOrderById(id, updates) {
    return Order.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  },

  // Slice 15: Articles & Videos CMS
  async listArticles({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: rx }, { slug: rx }, { category: rx }];
    }
    const [items, total] = await Promise.all([
      Article.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(pageSize).lean(),
      Article.countDocuments(filter),
    ]);
    return { items, total };
  },

  findArticleById(id) {
    return Article.findById(id).lean();
  },

  findArticleBySlug(slug) {
    return Article.findOne({ slug }).lean();
  },

  createArticle(data) {
    return Article.create(data);
  },

  updateArticleById(id, updates) {
    return Article.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  async listVideos({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: rx }, { slug: rx }, { category: rx }];
    }
    const [items, total] = await Promise.all([
      Video.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(pageSize).lean(),
      Video.countDocuments(filter),
    ]);
    return { items, total };
  },

  findVideoById(id) {
    return Video.findById(id).lean();
  },

  findVideoBySlug(slug) {
    return Video.findOne({ slug }).lean();
  },

  createVideo(data) {
    return Video.create(data);
  },

  updateVideoById(id, updates) {
    return Video.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  // Slice 16: Moderation & Support Queues
  async listReviews({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ productSlug: rx }, { reviewerName: rx }, { comment: rx }];
    }
    const [items, total] = await Promise.all([
      Review.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
      Review.countDocuments(filter),
    ]);
    return { items, total };
  },

  updateReviewById(id, updates) {
    return Review.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  },

  async listComplaints({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ referenceCode: rx }, { subject: rx }, { email: rx }];
    }
    const [items, total] = await Promise.all([
      Complaint.find(filter)
        .select("+internalNotes")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Complaint.countDocuments(filter),
    ]);
    return { items, total };
  },

  updateComplaintById(id, updates) {
    return Complaint.findByIdAndUpdate(id, { $set: updates }, { new: true })
      .select("+internalNotes")
      .lean();
  },

  async listReturns({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ referenceCode: rx }, { orderNumber: rx }, { email: rx }];
    }
    const [items, total] = await Promise.all([
      ReturnRequest.find(filter)
        .select("+internalNotes +approvedRefundBdt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),
      ReturnRequest.countDocuments(filter),
    ]);
    return { items, total };
  },

  updateReturnById(id, updates) {
    return ReturnRequest.findByIdAndUpdate(id, { $set: updates }, { new: true })
      .select("+internalNotes +approvedRefundBdt")
      .lean();
  },

  async listContactMessages({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ referenceCode: rx }, { subject: rx }, { email: rx }];
    }
    const [items, total] = await Promise.all([
      ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize).lean(),
      ContactMessage.countDocuments(filter),
    ]);
    return { items, total };
  },

  updateContactById(id, updates) {
    return ContactMessage.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  },
};
