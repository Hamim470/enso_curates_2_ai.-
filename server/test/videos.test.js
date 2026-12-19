import assert from "node:assert/strict";
import test from "node:test";
import {
  extractYouTubeId,
  parseVideoListQuery,
  toPublicVideo,
} from "../src/lib/contentValidation.js";
import { createVideoService } from "../src/services/videoService.js";

const SAMPLE_VIDEOS = [
  {
    _id: "vid_1",
    slug: "swaddle-folding-demo",
    title: "Gentle Muslin Swaddle Folding Guide",
    description: "Step-by-step demonstration for breathable cotton wraps.",
    category: "demonstrations",
    format: "landscape",
    youtubeId: "dQw4w9WgXcQ",
    durationSeconds: 185,
    relatedProductSlugs: ["organic-muslin-swaddle-set"],
    status: "published",
    publishedAt: "2026-12-15T00:00:00.000Z",
    isDemo: true,
  },
  {
    _id: "vid_2",
    slug: "quick-daypack-check",
    title: "Inside the Organic Canvas Daypack",
    description: "Short vertical walkthrough of pocket capacity and straps.",
    category: "showcases",
    format: "short",
    youtubeId: "aqz-KE-bpKQ",
    durationSeconds: 52,
    relatedProductSlugs: ["organic-canvas-daypack"],
    status: "published",
    publishedAt: "2026-12-14T00:00:00.000Z",
    isDemo: true,
  },
  {
    _id: "vid_draft",
    slug: "draft-video",
    title: "Hidden Draft",
    description: "Must not leak.",
    category: "demonstrations",
    format: "landscape",
    youtubeId: "dQw4w9WgXcQ",
    status: "draft",
  },
];

function createFakeRepo() {
  return {
    async findPublishedVideos({ category, format, q, skip, limit }) {
      let matched = SAMPLE_VIDEOS.filter((v) => v.status === "published");
      if (category) matched = matched.filter((v) => v.category === category);
      if (format) matched = matched.filter((v) => v.format === format);
      if (q) {
        const needle = q.toLowerCase();
        matched = matched.filter(
          (v) => v.title.toLowerCase().includes(needle) || v.description.toLowerCase().includes(needle),
        );
      }
      return { items: matched.slice(skip, skip + limit), total: matched.length };
    },
    async findPublishedVideoBySlug(slug) {
      return SAMPLE_VIDEOS.find((v) => v.slug === slug && v.status === "published") || null;
    },
    async findRelatedPublishedVideos(video) {
      return SAMPLE_VIDEOS.filter(
        (v) => v.status === "published" && v.category === video.category && v.slug !== video.slug,
      );
    },
  };
}

test("extractYouTubeId accepts official YouTube formats and rejects unsafe URLs", () => {
  assert.equal(extractYouTubeId("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeId("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
  assert.equal(extractYouTubeId("https://www.youtube.com/watch?v=aqz-KE-bpKQ"), "aqz-KE-bpKQ");
  assert.equal(extractYouTubeId("https://www.youtube.com/shorts/aqz-KE-bpKQ"), "aqz-KE-bpKQ");
  assert.equal(extractYouTubeId("javascript:alert(1)"), null);
  assert.equal(extractYouTubeId("https://evil.example.com/embed/dQw4w9WgXcQ"), null);
});

test("parseVideoListQuery rejects invalid category and format", () => {
  assert.throws(
    () => parseVideoListQuery({ category: "invalid", format: "square" }),
    (err) => err.status === 422 && err.fields.length === 2,
  );
});

test("toPublicVideo generates privacy-enhanced youtube-nocookie embed URL", () => {
  const pub = toPublicVideo(SAMPLE_VIDEOS[0]);
  assert.equal(pub?.embedUrl, "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0");
  assert.equal(toPublicVideo({ ...SAMPLE_VIDEOS[0], youtubeId: "bad!" }), null);
});

test("videoService filters by format and excludes drafts", async () => {
  const service = createVideoService(createFakeRepo());
  const shorts = await service.listVideos({ format: "short" });
  assert.deepEqual(shorts.data.map((v) => v.slug), ["quick-daypack-check"]);

  await assert.rejects(
    () => service.getVideoBySlug("draft-video"),
    (err) => err.status === 404,
  );
});
