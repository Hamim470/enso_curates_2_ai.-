import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "Product",
    },
    slug: {
      type: String,
      required: true,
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
    unitPriceBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    lineTotalBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    returned: {
      type: Boolean,
      default: false,
    },
    refunded: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 32,
    },
    status: {
      type: String,
      enum: ["Pending COD", "Contact Pending", "Confirmed", "Paid", "Delivered", "Cancelled"],
      default: "Pending COD",
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["COD", "CONTACT_ORDER"],
      required: true,
    },
    // Online payment gateway excluded in free build; flags remain compatible with Best Sellers pipeline.
    deliveryVerified: {
      type: Boolean,
      default: false,
    },
    ipnValidated: {
      type: Boolean,
      default: false,
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true,
    },
    deliveryZone: {
      type: String,
      enum: ["inside_dhaka", "outside_dhaka"],
      required: true,
    },
    currency: {
      type: String,
      enum: ["BDT"],
      default: "BDT",
      immutable: true,
    },
    subtotalBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryFeeBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    totalBdt: {
      type: Number,
      required: true,
      min: 0,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator(items) {
          return Array.isArray(items) && items.length >= 1 && items.length <= 20;
        },
        message: "Orders must contain between 1 and 20 item lines.",
      },
    },
    customer: {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      phone: { type: String, required: true, trim: true, maxlength: 24 },
      email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
      address: { type: String, required: true, trim: true, maxlength: 400 },
      city: { type: String, required: true, trim: true, maxlength: 80 },
      notes: { type: String, trim: true, maxlength: 500, default: "" },
    },
  },
  { timestamps: true },
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ status: 1, isDemo: 1, createdAt: -1 });

export const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
