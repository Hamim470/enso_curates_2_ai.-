import assert from "node:assert/strict";
import test from "node:test";
import {
  parseArticleListQuery,
  toPublicArticleDetail,
  toPublicArticleSummary,
} from "../src/lib/contentValidation.js";
import { createArticleService } from "../src/services/articleService.js";

const SAMPLE_ARTICLES = [
  {
    _id: "art_1",
    slug: "safe-newborn-sleep-guide",
    title: "Safe Sleep Basics for Newborns",
    excerpt: "Calm, practical room setup guidance for the first months.",
    category: "newborn-care",
    sections: [{ heading: "Room Setup", text: "Keep the sleep surface flat and uncluttered." }],
    readingTimeMinutes: 5,
    expertReviewed: true,
    reviewerName: "Dr. Sample Name",
    reviewerCredentials: "MBBS, Pediatrics (Fixture)",
    reviewedAt: "2026-12-10T00:00:00.000Z",
    status: "published",
    publishedAt: "2026-12-12T00:00:00.000Z",
    approvedByAdminId: "admin_1",
    isDemo: true,
  },
  {
    _id: "art_2",
    slug: "unverified-expert-flag",
    title: "Packing a Daypack for Short Outings",
    excerpt: "Simple essentials checklist without overpacking.",
    category: "buying-guides",
    sections: [{ text: "Pack only what suits the trip duration." }],
    readingTimeMinutes: 3,
    expertReviewed: true, // Missing reviewer credentials -> must NOT claim expert-reviewed!
    reviewerName: "",
    reviewerCredentials: "",
    status: "published",
    publishedAt: "2026-12-14T00:00:00.000Z",
  },
  {
    _id: "art_draft",
    slug: "hidden-draft-article",
    title: "Draft Article",
    excerpt: "Must remain private.",
    category: "newborn-care",
    status: "draft",
    publishedAt: "2026-12-18T00:00:00.000Z",
  },
];

function createFakeRepo() {
  return {
    async findPublishedArticles({ category, q, skip, limit }) {
      let matched = SAMPLE_ARTICLES.filter((a) => a.status === "published");
      if (category) matched = matched.filter((a) => a.category === category);
      if (q) {
        const needle = q.toLowerCase();
        matched = matched.filter(
          (a) => a.title.toLowerCase().includes(needle) || a.excerpt.toLowerCase().includes(needle),
        );
      }
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async findPublishedArticleBySlug(slug) {
      return SAMPLE_ARTICLES.find((a) => a.slug === slug && a.status === "published") || null;
    },
    async findRelatedPublishedArticles(article) {
      return SAMPLE_ARTICLES.filter(
        (a) => a.status === "published" && a.category === article.category && a.slug !== article.slug,
      );
    },
  };
}

test("parseArticleListQuery rejects unsupported category", () => {
  assert.throws(
    () => parseArticleListQuery({ category: "medical-advice" }),
    (err) => err.status === 422 && err.fields.some((f) => f.field === "category"),
  );
});

test("toPublicArticleSummary enforces verified reviewer metadata and strips admin fields", () => {
  const verified = toPublicArticleSummary(SAMPLE_ARTICLES[0]);
  assert.equal(verified.isExpertReviewed, true);
  assert.equal(verified.reviewer?.name, "Dr. Sample Name");
  assert.equal("approvedByAdminId" in verified, false);

  const unverified = toPublicArticleSummary(SAMPLE_ARTICLES[1]);
  assert.equal(unverified.isExpertReviewed, false);
  assert.equal(unverified.reviewer, null);
});

test("articleService excludes drafts and shapes safe detail sections", async () => {
  const service = createArticleService(createFakeRepo());
  const list = await service.listArticles({ category: "newborn-care" });
  assert.deepEqual(list.data.map((a) => a.slug), ["safe-newborn-sleep-guide"]);

  const detail = await service.getArticleBySlug("safe-newborn-sleep-guide");
  assert.equal(detail.article.sections.length, 1);
  assert.equal(toPublicArticleDetail(SAMPLE_ARTICLES[0]).sections[0].heading, "Room Setup");

  await assert.rejects(
    () => service.getArticleBySlug("hidden-draft-article"),
    (err) => err.status === 404,
  );
});
