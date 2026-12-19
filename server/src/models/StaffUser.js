import mongoose from "mongoose";
import { STAFF_ROLES } from "../contracts/admin.js";

export { STAFF_ROLES };

const staffUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    // Stored as scrypt$<saltHex>$<hashHex>; never returned unless explicitly selected.
    passwordHash: {
      type: String,
      required: true,
      select: false,
      maxlength: 300,
    },
    role: {
      type: String,
      enum: STAFF_ROLES,
      required: true,
      default: "support",
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

staffUserSchema.index({ role: 1, isActive: 1 });

export const StaffUser =
  mongoose.models.StaffUser || mongoose.model("StaffUser", staffUserSchema);
