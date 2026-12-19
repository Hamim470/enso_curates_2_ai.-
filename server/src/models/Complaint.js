import mongoose from "mongoose";
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES } from "../contracts/support.js";

export { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES };

const complaintSchema = new mongoose.Schema(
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
      trim: true,
      uppercase: true,
      maxlength: 32,
      default: "",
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
    category: {
      type: String,
      enum: COMPLAINT_CATEGORIES,
      required: true,
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2500,
    },
    status: {
      type: String,
      enum: COMPLAINT_STATUSES,
      default: "submitted",
      index: true,
    },
    customerMessage: {
      type: String,
      trim: true,
      maxlength: 600,
      default: "Your complaint has been received and is queued for staff review.",
    },
    // Internal staff-only note — never included in customer-facing DTOs.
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

complaintSchema.index({ referenceCode: 1, email: 1 });
complaintSchema.index({ status: 1, createdAt: -1 });

export const Complaint =
  mongoose.models.Complaint || mongoose.model("Complaint", complaintSchema);
