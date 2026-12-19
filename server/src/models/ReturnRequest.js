import mongoose from "mongoose";
import {
  RETURN_ELIGIBILITY_STATUSES,
  RETURN_REASONS,
  RETURN_RESOLUTIONS,
  RETURN_STATUSES,
} from "../contracts/support.js";

export {
  RETURN_ELIGIBILITY_STATUSES,
  RETURN_REASONS,
  RETURN_RESOLUTIONS,
  RETURN_STATUSES,
};

const returnRequestSchema = new mongoose.Schema(
  {
    referenceCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: 32,
    },
    orderNumber: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 32,
      index: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      default: null,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
      index: true,
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 24,
      default: "",
    },
    reason: {
      type: String,
      enum: RETURN_REASONS,
      required: true,
    },
    resolutionPreference: {
      type: String,
      enum: RETURN_RESOLUTIONS,
      required: true,
    },
    itemDetails: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: RETURN_STATUSES,
      default: "submitted",
      index: true,
    },
    eligibilityStatus: {
      type: String,
      enum: RETURN_ELIGIBILITY_STATUSES,
      default: "pending_verification",
    },
    customerMessage: {
      type: String,
      trim: true,
      maxlength: 600,
      default: "Your return request has been received and awaits staff review under our 7-day policy.",
    },
    // Internal staff-only fields — never returned to customers.
    approvedRefundBdt: {
      type: Number,
      min: 0,
      default: null,
      select: false,
    },
    internalNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
      select: false,
    },
  },
  { timestamps: true },
);

returnRequestSchema.index({ referenceCode: 1, email: 1 });
returnRequestSchema.index({ status: 1, createdAt: -1 });

export const ReturnRequest =
  mongoose.models.ReturnRequest || mongoose.model("ReturnRequest", returnRequestSchema);
