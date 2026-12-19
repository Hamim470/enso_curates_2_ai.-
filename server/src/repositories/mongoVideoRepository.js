import { escapeRegex } from "../lib/catalogValidation.js";
import { Video } from "../models/Video.js";

const PUBLIC_VIDEO_PROJECTION = {
  slug: 1,
  title: 1,
  titleBn: 1,
  description: 1,
  category: 1,
  format: 1,
  youtubeId: 1,
  thumbnailUrl: 1,
  durationSeconds: 1,
  relatedProductSlugs: 1,
  status: 1,
  publishedAt: 1,
  isDemo: 1,
};

export const mongoVideoRepository = {
  async findPublishedVideos({ category, format, q, skip, limit }) {
    /** @type {Record<string, any>} */
    const filter = { status: "published" };
    if (category) filter.category = category;
    if (format) filter.format = format;
    if (q) {
      const pattern = new RegExp(escapeRegex(q), "i");
      filter.$or = [{ title: pattern }, { titleBn: pattern }, { description: pattern }];
    }

    const [items, total] = await Promise.all([
      Video.find(filter, PUBLIC_VIDEO_PROJECTION)
        .sort({ publishedAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Video.countDocuments(filter),
    ]);

    return { items, total };
  },

  async findPublishedVideoBySlug(slug) {
    return Video.findOne({ slug, status: "published" }, PUBLIC_VIDEO_PROJECTION).lean();
  },

  async findRelatedPublishedVideos(video, limit = 3) {
    return Video.find(
      {
        status: "published",
        category: video.category,
        slug: { $ne: video.slug },
      },
      PUBLIC_VIDEO_PROJECTION,
    )
      .sort({ publishedAt: -1, _id: -1 })
      .limit(limit)
      .lean();
  },
};
