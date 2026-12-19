import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    productSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
      index: true,
    },
    reviewerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    reviewerEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 160,
      default: "",
    },
    orderNumberRef: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 32,
      default: "",
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1200,
    },
    // Derived strictly on the server from non-demo Paid/Delivered orders (never trusted from client).
    verifiedPurchase: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    publishedAt: {
      type: Date,
      default: null,
      index: true,
    },
    moderatedByAdminId: {
      type: String,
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

reviewSchema.index({ status: 1, productSlug: 1, publishedAt: -1 });
reviewSchema.index({ status: 1, verifiedPurchase: 1, publishedAt: -1 });

export const Review = mongoose.models.Review || mongoose.model("Review", reviewSchema);
