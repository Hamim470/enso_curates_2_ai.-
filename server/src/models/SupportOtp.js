import mongoose from "mongoose";
import { SUPPORT_OTP_SCOPES } from "../contracts/support.js";

export { SUPPORT_OTP_SCOPES };

const supportOtpSchema = new mongoose.Schema(
  {
    scope: {
      type: String,
      enum: SUPPORT_OTP_SCOPES,
      required: true,
    },
    referenceCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      maxlength: 32,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 160,
    },
    // Stores HMAC-SHA256 hash only — plaintext OTP codes are never persisted.
    codeHash: {
      type: String,
      required: true,
      maxlength: 128,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    consumedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

supportOtpSchema.index({ scope: 1, referenceCode: 1, email: 1, createdAt: -1 });
supportOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const SupportOtp =
  mongoose.models.SupportOtp || mongoose.model("SupportOtp", supportOtpSchema);
