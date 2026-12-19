import { Order } from "../models/Order.js";
import { Review } from "../models/Review.js";

const PUBLIC_REVIEW_PROJECTION = {
  productSlug: 1,
  reviewerName: 1,
  rating: 1,
  title: 1,
  comment: 1,
  verifiedPurchase: 1,
  status: 1,
  publishedAt: 1,
  isDemo: 1,
};

export const mongoReviewRepository = {
  async findApprovedReviews({ productSlug, rating, verifiedOnly, skip, limit }) {
    /** @type {Record<string, any>} */
    const filter = { status: "approved" };
    if (productSlug) filter.productSlug = productSlug;
    if (rating !== null) filter.rating = rating;
    if (verifiedOnly) {
      filter.verifiedPurchase = true;
      filter.isDemo = { $ne: true };
    }

    const summaryFilter = { status: "approved", ...(productSlug ? { productSlug } : {}) };

    const [items, total, summaryAgg] = await Promise.all([
      Review.find(filter, PUBLIC_REVIEW_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Review.countDocuments(filter),
      Review.aggregate([
        { $match: summaryFilter },
        {
          $group: {
            _id: null,
            avg: { $avg: "$rating" },
            count: { $sum: 1 },
            verified: {
              $sum: {
                $cond: [
                  { $and: [{ $eq: ["$verifiedPurchase", true] }, { $ne: ["$isDemo", true] }] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
    ]);

    const stats = summaryAgg[0] || null;
    return {
      items,
      total,
      summary: {
        averageRating: stats ? Math.round(Number(stats.avg) * 10) / 10 : null,
        totalReviews: stats ? Number(stats.count) : 0,
        verifiedCount: stats ? Number(stats.verified) : 0,
      },
    };
  },

  async findQualifyingOrderForReview({ orderNumber, productSlug, reviewerEmail }) {
    if (!orderNumber) return null;
    /** @type {Record<string, any>} */
    const filter = {
      orderNumber,
      isDemo: { $ne: true },
      status: { $in: ["Paid", "Delivered"] },
      items: {
        $elemMatch: {
          slug: productSlug,
          returned: { $ne: true },
          refunded: { $ne: true },
        },
      },
    };
    if (reviewerEmail) {
      filter["customer.email"] = reviewerEmail;
    }
    return Order.findOne(filter, { _id: 1, orderNumber: 1, "customer.email": 1 }).lean();
  },

  async createReview(reviewDoc) {
    const created = await Review.create(reviewDoc);
    return created.toObject();
  },
};
