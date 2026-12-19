import { Complaint } from "../models/Complaint.js";
import { Order } from "../models/Order.js";
import { ReturnRequest } from "../models/ReturnRequest.js";
import { SupportOtp } from "../models/SupportOtp.js";

/**
 * MongoDB repository for Slice 9 (Complaints + Email OTP) and Slice 10 (Returns & Refunds).
 * Note: internalNotes and approvedRefundBdt have `select: false` on their schemas.
 */
export const mongoSupportRepository = {
  createComplaint(data) {
    return Complaint.create(data);
  },

  findComplaintByRefAndEmail(referenceCode, email) {
    return Complaint.findOne({ referenceCode, email }).lean();
  },

  findComplaintByRef(referenceCode) {
    return Complaint.findOne({ referenceCode }).lean();
  },

  findOrderByNumberAndEmail(orderNumber, email) {
    return Order.findOne({
      orderNumber,
      "customer.email": email,
    })
      .select("_id orderNumber status isDemo createdAt updatedAt")
      .lean();
  },

  createReturnRequest(data) {
    return ReturnRequest.create(data);
  },

  findReturnByRefAndEmail(referenceCode, email) {
    return ReturnRequest.findOne({ referenceCode, email }).lean();
  },

  findReturnByRef(referenceCode) {
    return ReturnRequest.findOne({ referenceCode }).lean();
  },

  findLatestOtp({ scope, referenceCode, email }) {
    return SupportOtp.findOne({
      scope,
      referenceCode,
      email,
    })
      .sort({ createdAt: -1 })
      .lean();
  },

  async replaceActiveOtp({ scope, referenceCode, email, codeHash, expiresAt, maxAttempts }) {
    // Invalidate any previous unconsumed OTPs for the same record + email.
    await SupportOtp.updateMany(
      { scope, referenceCode, email, consumedAt: null },
      { $set: { consumedAt: new Date() } },
    );
    return SupportOtp.create({
      scope,
      referenceCode,
      email,
      codeHash,
      expiresAt,
      maxAttempts,
      attempts: 0,
      consumedAt: null,
    });
  },

  incrementOtpAttempt(id) {
    return SupportOtp.findOneAndUpdate(
      { _id: id, consumedAt: null },
      { $inc: { attempts: 1 } },
      { new: true },
    ).lean();
  },

  consumeOtpAtomically(id, expectedCodeHash) {
    return SupportOtp.findOneAndUpdate(
      {
        _id: id,
        codeHash: expectedCodeHash,
        consumedAt: null,
        expiresAt: { $gt: new Date() },
      },
      { $set: { consumedAt: new Date() } },
      { new: true },
    ).lean();
  },
};
