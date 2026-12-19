import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";

/**
 * MongoDB repository backing Slice 5 order creation.
 * Reads authoritative pricing/availability strictly from the Product collection.
 */
export const mongoOrderRepository = {
  async findProductsBySlugs(slugs) {
    return Product.find(
      { slug: { $in: slugs } },
      {
        _id: 1,
        slug: 1,
        name: 1,
        priceBdt: 1,
        status: 1,
        isAvailable: 1,
        stockQuantity: 1,
        isDemo: 1,
      },
    ).lean();
  },

  async createOrder(orderDoc) {
    const created = await Order.create(orderDoc);
    return created.toObject();
  },
};
