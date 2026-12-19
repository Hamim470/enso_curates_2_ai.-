import mongoose from "mongoose";

const articleSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true, maxlength: 160, default: "" },
    text: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  { _id: false },
);

const articleSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 180,
    },
    titleBn: {
      type: String,
      trim: true,
      maxlength: 220,
      default: "",
    },
    excerpt: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "parenting-tips",
        "newborn-care",
        "baby-care",
        "child-development",
        "learning-activities",
        "buying-guides",
      ],
      index: true,
    },
    sections: {
      type: [articleSectionSchema],
      default: [],
      validate: {
        validator(items) {
          return Array.isArray(items) && items.length <= 20;
        },
        message: "An article may contain at most 20 sections.",
      },
    },
    readingTimeMinutes: {
      type: Number,
      default: 4,
      min: 1,
      max: 60,
    },
    coverImageUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    coverImageAlt: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    relatedProductSlugs: {
      type: [String],
      default: [],
    },
    // Expert-reviewed claim is allowed publicly ONLY when all fields below are verified.
    expertReviewed: {
      type: Boolean,
      default: false,
    },
    reviewerName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    reviewerCredentials: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    disclaimer: {
      type: String,
      trim: true,
      maxlength: 400,
      default: "",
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
    approvedByAdminId: {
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

articleSchema.index({ status: 1, category: 1, publishedAt: -1 });

export const Article = mongoose.models.Article || mongoose.model("Article", articleSchema);
