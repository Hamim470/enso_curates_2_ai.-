import mongoose from "mongoose";
import { escapeRegex } from "../lib/catalogValidation.js";
import { Category } from "../models/Category.js";
import { Collection } from "../models/Collection.js";
import { Product } from "../models/Product.js";

const PUBLIC_PRODUCT_PROJECTION = {
  slug: 1,
  name: 1,
  nameBn: 1,
  shortDescription: 1,
  priceBdt: 1,
  compareAtPriceBdt: 1,
  currency: 1,
  categorySlug: 1,
  categoryName: 1,
  collections: 1,
  images: 1,
  isAvailable: 1,
  status: 1,
  publishedAt: 1,
  offerLabel: 1,
  isDemo: 1,
};

const PUBLIC_PRODUCT_DETAIL_PROJECTION = {
  ...PUBLIC_PRODUCT_PROJECTION,
  description: 1,
  stockQuantity: 1,
};

const SORT_MAP = {
  newest: { publishedAt: -1, _id: -1 },
  price_asc: { priceBdt: 1, _id: -1 },
  price_desc: { priceBdt: -1, _id: -1 },
  name_asc: { name: 1, _id: -1 },
};

/**
 * MongoDB repository backing Slice 2 and Slice 3 public catalog routes.
 * Excludes drafts, archived, unavailable products, and internal source metadata.
 */
export const mongoCatalogRepository = {
  async findPublishedCategories() {
    return Category.find({ status: "published" }, { slug: 1, name: 1, nameBn: 1, status: 1 })
      .sort({ name: 1 })
      .lean();
  },

  async findPublishedCollections() {
    return Collection.find({ status: "published" })
      .sort({ displayOrder: 1, title: 1 })
      .lean();
  },

  async findCollectionBySlug(slug) {
    return Collection.findOne({ slug, status: "published" }).lean();
  },

  async countPublishedProductsByCollection(slug) {
    return Product.countDocuments({
      status: "published",
      isAvailable: true,
      collections: slug,
    });
  },

  async findPublishedProductsByCollection(slug, { skip, limit }) {
    const filter = {
      status: "published",
      isAvailable: true,
      collections: slug,
    };

    const [items, total] = await Promise.all([
      Product.find(filter, PUBLIC_PRODUCT_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items, total };
  },

  async searchPublishedProducts({
    q,
    category,
    collection,
    minPrice,
    maxPrice,
    onOffer,
    sort,
    skip,
    limit,
  }) {
    /** @type {Record<string, any>} */
    const filter = {
      status: "published",
      isAvailable: true,
    };

    const andConditions = [];

    if (q) {
      const pattern = new RegExp(escapeRegex(q), "i");
      andConditions.push({
        $or: [
          { name: pattern },
          { nameBn: pattern },
          { shortDescription: pattern },
          { categoryName: pattern },
        ],
      });
    }

    if (category) {
      filter.categorySlug = category;
    }

    if (collection) {
      filter.collections = collection;
    }

    if (minPrice !== null || maxPrice !== null) {
      filter.priceBdt = {};
      if (minPrice !== null) filter.priceBdt.$gte = minPrice;
      if (maxPrice !== null) filter.priceBdt.$lte = maxPrice;
    }

    if (onOffer) {
      andConditions.push({
        $or: [
          { offerLabel: { $nin: [null, ""] } },
          { $expr: { $gt: ["$compareAtPriceBdt", "$priceBdt"] } },
        ],
      });
    }

    if (andConditions.length > 0) {
      filter.$and = andConditions;
    }

    const sortSpec = SORT_MAP[sort] || SORT_MAP.newest;

    const [items, total] = await Promise.all([
      Product.find(filter, PUBLIC_PRODUCT_PROJECTION)
        .sort(sortSpec)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items, total };
  },

  async findNewArrivals({ skip, limit }) {
    const filter = {
      status: "published",
      isAvailable: true,
      publishedAt: { $ne: null },
    };

    const [items, total] = await Promise.all([
      Product.find(filter, PUBLIC_PRODUCT_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items, total };
  },

  async getQualifyingSalesProductRanking(limit) {
    const db = mongoose.connection?.db;
    if (!db) return [];

    const existing = await db.listCollections({ name: "orders" }).toArray();
    if (existing.length === 0) return [];

    const pipeline = [
      {
        $match: {
          isDemo: { $ne: true },
          status: { $in: ["Paid", "Delivered"] },
          $or: [
            { paymentMethod: "COD", deliveryVerified: true },
            { paymentMethod: "SSLCOMMERZ", ipnValidated: true },
          ],
        },
      },
      { $unwind: "$items" },
      {
        $match: {
          "items.returned": { $ne: true },
          "items.refunded": { $ne: true },
        },
      },
      {
        $group: {
          _id: { $toString: "$items.productId" },
          netQty: { $sum: { $ifNull: ["$items.quantity", 0] } },
        },
      },
      { $match: { netQty: { $gt: 0 } } },
      { $sort: { netQty: -1, _id: 1 } },
      { $limit: limit },
    ];

    const rows = await db.collection("orders").aggregate(pipeline).toArray();
    return rows.map((row) => ({ productId: String(row._id), netQty: Number(row.netQty) }));
  },

  async findPublishedProductsByIds(ids) {
    return Product.find(
      {
        _id: { $in: ids },
        status: "published",
        isAvailable: true,
      },
      PUBLIC_PRODUCT_PROJECTION,
    ).lean();
  },

  async findCuratedBestSellers({ skip, limit }) {
    const filter = {
      status: "published",
      isAvailable: true,
      isCuratedBestSeller: true,
    };

    const [items, total] = await Promise.all([
      Product.find(filter, PUBLIC_PRODUCT_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    return { items, total };
  },

  async findPublishedProductBySlug(slug) {
    return Product.findOne(
      { slug, status: "published" },
      PUBLIC_PRODUCT_DETAIL_PROJECTION,
    ).lean();
  },

  async findRelatedPublishedProducts(product, limit = 3) {
    const orClauses = [];
    if (product.categorySlug) {
      orClauses.push({ categorySlug: product.categorySlug });
    }
    if (Array.isArray(product.collections) && product.collections.length > 0) {
      orClauses.push({ collections: { $in: product.collections } });
    }

    /** @type {Record<string, any>} */
    const filter = {
      status: "published",
      isAvailable: true,
      slug: { $ne: product.slug },
    };

    if (orClauses.length > 0) {
      filter.$or = orClauses;
    }

    return Product.find(filter, PUBLIC_PRODUCT_PROJECTION)
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit)
      .lean();
  },
};
