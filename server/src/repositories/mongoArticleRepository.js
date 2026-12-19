import { escapeRegex } from "../lib/catalogValidation.js";
import { Article } from "../models/Article.js";

const PUBLIC_ARTICLE_PROJECTION = {
  slug: 1,
  title: 1,
  titleBn: 1,
  excerpt: 1,
  category: 1,
  readingTimeMinutes: 1,
  coverImageUrl: 1,
  coverImageAlt: 1,
  expertReviewed: 1,
  reviewerName: 1,
  reviewerCredentials: 1,
  reviewedAt: 1,
  status: 1,
  publishedAt: 1,
  isDemo: 1,
};

const PUBLIC_ARTICLE_DETAIL_PROJECTION = {
  ...PUBLIC_ARTICLE_PROJECTION,
  sections: 1,
  relatedProductSlugs: 1,
  disclaimer: 1,
};

export const mongoArticleRepository = {
  async findPublishedArticles({ category, q, skip, limit }) {
    /** @type {Record<string, any>} */
    const filter = { status: "published" };
    if (category) filter.category = category;
    if (q) {
      const pattern = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: pattern }, { titleBn: pattern }, { excerpt: pattern }];
    }

    const [items, total] = await Promise.all([
      Article.find(filter, PUBLIC_ARTICLE_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Article.countDocuments(filter),
    ]);

    return { items, total };
  },

  async findPublishedArticleBySlug(slug) {
    return Article.findOne(
      { slug, status: "published" },
      PUBLIC_ARTICLE_DETAIL_PROJECTION,
    ).lean();
  },

  async findRelatedPublishedArticles(article, limit = 3) {
    return Article.find(
      {
        status: "published",
        category: article.category,
        slug: { $ne: article.slug },
      },
      PUBLIC_ARTICLE_PROJECTION,
    )
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit)
      .lean();
  },
};
