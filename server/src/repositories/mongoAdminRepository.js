import { Category } from "../models/Category.js";
import { Collection } from "../models/Collection.js";
import { Complaint } from "../models/Complaint.js";
import { ContactMessage } from "../models/ContactMessage.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { ReturnRequest } from "../models/ReturnRequest.js";
import { Review } from "../models/Review.js";
import { StaffUser } from "../models/StaffUser.js";
import { escapeRegex } from "../lib/catalogValidation.js";

export const mongoAdminRepository = {
  countStaffUsers() {
    return StaffUser.countDocuments();
  },

  findStaffByEmailWithPassword(email) {
    return StaffUser.findOne({ email }).select("+passwordHash").lean();
  },

  findStaffById(id) {
    return StaffUser.findById(id).lean();
  },

  listStaffUsers() {
    return StaffUser.find().sort({ createdAt: 1 }).lean();
  },

  createStaffUser(data) {
    return StaffUser.create(data);
  },

  updateStaffById(id, updates) {
    return StaffUser.findByIdAndUpdate(id, { $set: updates }, { new: true }).lean();
  },

  touchLastLogin(id, when = new Date()) {
    return StaffUser.updateOne({ _id: id }, { $set: { lastLoginAt: when } });
  },

  async getOverviewCounts() {
    const [
      totalProducts,
      publishedProducts,
      draftProducts,
      archivedProducts,
      outOfStockProducts,
      totalOrders,
      pendingReviews,
      openComplaints,
      openReturns,
      newContactMessages,
    ] = await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ status: "published" }),
      Product.countDocuments({ status: "draft" }),
      Product.countDocuments({ status: "archived" }),
      Product.countDocuments({ status: "published", isAvailable: false }),
      Order.countDocuments(),
      Review.countDocuments({ status: "pending" }),
      Complaint.countDocuments({ status: { $in: ["submitted", "under_review", "awaiting_customer"] } }),
      ReturnRequest.countDocuments({ status: { $in: ["submitted", "under_review"] } }),
      ContactMessage.countDocuments({ status: "new" }),
    ]);

    return {
      products: {
        total: totalProducts,
        published: publishedProducts,
        draft: draftProducts,
        archived: archivedProducts,
        outOfStock: outOfStockProducts,
      },
      orders: { total: totalOrders },
      reviews: { pending: pendingReviews },
      complaints: { open: openComplaints },
      returns: { open: openReturns },
      contactMessages: { unread: newContactMessages },
    };
  },

  async listAdminProducts({ q = "", status = "all", skip = 0, pageSize = 12 }) {
    const filter = {};
    if (status && status !== "all") {
      filter.status = status;
    }
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ name: rx }, { slug: rx }, { categoryName: rx }];
    }

    const [items, total] = await Promise.all([
      Product.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(pageSize).lean(),
      Product.countDocuments(filter),
    ]);
    return { items, total };
  },

  findProductById(id) {
    return Product.findById(id).lean();
  },

  findProductBySlug(slug) {
    return Product.findOne({ slug }).lean();
  },

  createProduct(data) {
    return Product.create(data);
  },

  updateProductById(id, updates) {
    return Product.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  listCategories() {
    return Category.find().sort({ name: 1 }).lean();
  },

  createCategory(data) {
    return Category.create(data);
  },

  listCollections() {
    return Collection.find().sort({ displayOrder: 1, title: 1 }).lean();
  },
};
