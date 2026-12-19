import mongoose from "mongoose";

const collectionSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 80,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    titleBn: {
      type: String,
      trim: true,
      maxlength: 160,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    descriptionBn: {
      type: String,
      trim: true,
      maxlength: 600,
      default: "",
    },
    group: {
      type: String,
      enum: ["primary", "products", "special"],
      default: "primary",
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true },
);

collectionSchema.index({ status: 1, displayOrder: 1 });

export const Collection =
  mongoose.models.Collection || mongoose.model("Collection", collectionSchema);
