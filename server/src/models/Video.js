import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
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
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    category: {
      type: String,
      required: true,
      enum: ["demonstrations", "reviews", "tutorials", "showcases", "parenting-guides"],
      index: true,
    },
    format: {
      type: String,
      required: true,
      enum: ["landscape", "short"],
      default: "landscape",
      index: true,
    },
    youtubeId: {
      type: String,
      required: true,
      trim: true,
      match: /^[A-Za-z0-9_-]{11}$/,
    },
    thumbnailUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: null,
    },
    durationSeconds: {
      type: Number,
      min: 1,
      max: 14400,
      default: null,
    },
    relatedProductSlugs: {
      type: [String],
      default: [],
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

videoSchema.index({ status: 1, category: 1, format: 1, publishedAt: -1 });

export const Video = mongoose.models.Video || mongoose.model("Video", videoSchema);
