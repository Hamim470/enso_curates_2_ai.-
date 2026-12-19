import mongoose from "mongoose";

const productImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    publicId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 250,
    },
    alt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    width: { type: Number, min: 1 },
    height: { type: Number, min: 1 },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    nameBn: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    shortDescription: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: "",
    },
    priceBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    compareAtPriceBdt: {
      type: Number,
      min: 0,
      default: null,
    },
    currency: {
      type: String,
      enum: ["BDT"],
      default: "BDT",
      immutable: true,
    },
    categorySlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    collections: {
      type: [String],
      default: [],
      index: true,
    },
    images: {
      type: [productImageSchema],
      default: [],
      validate: {
        validator(items) {
          return Array.isArray(items) && items.length <= 6;
        },
        message: "A product may have at most 6 images.",
      },
    },
    stockQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    isAvailable: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    isCuratedBestSeller: {
      type: Boolean,
      default: false,
      index: true,
    },
    offerLabel: {
      type: String,
      trim: true,
      maxlength: 60,
      default: null,
    },
    // Approved source & authorization metadata (TASKS 0.2.8 — never exposed publicly).
    catalogSource: {
      type: String,
      enum: ["supplier_catalog", "manufacturer_catalog", "owner_original"],
      required: true,
    },
    sourceReference: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },
    sourceAuthorized: {
      type: Boolean,
      default: false,
    },
    approvedByAdminId: {
      type: String,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
);

productSchema.index({ status: 1, isAvailable: 1, publishedAt: -1 });
productSchema.index({ status: 1, isAvailable: 1, collections: 1, publishedAt: -1 });

export const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
