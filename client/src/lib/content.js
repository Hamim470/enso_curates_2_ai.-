import { apiFetch } from "./api";

export const ARTICLE_CATEGORIES = [
  { slug: "parenting-tips", label: "Parenting Tips", labelBn: "অভিভাবকত্বের টিপস" },
  { slug: "newborn-care", label: "Newborn Care", labelBn: "নবজাতকের যত্ন" },
  { slug: "baby-care", label: "Baby Care", labelBn: "শিশুর যত্ন" },
  { slug: "child-development", label: "Child Development", labelBn: "শিশুর বিকাশ" },
  { slug: "learning-activities", label: "Learning Activities", labelBn: "শেখার কার্যক্রম" },
  { slug: "buying-guides", label: "Buying Guides", labelBn: "কেনার গাইড" },
];

export const VIDEO_CATEGORIES = [
  { slug: "demonstrations", label: "Demonstrations", labelBn: "পণ্যের ব্যবহার" },
  { slug: "reviews", label: "Reviews", labelBn: "রিভিউ" },
  { slug: "tutorials", label: "Tutorials", labelBn: "টিউটোরিয়াল" },
  { slug: "showcases", label: "Showcases", labelBn: "কালেকশন প্রদর্শনী" },
  { slug: "parenting-guides", label: "Parenting Guides", labelBn: "অভিভাবক গাইড" },
];

export function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return "";
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function fetchArticles({ category = "", q = "", page = 1, pageSize = 9 } = {}) {
  return apiFetch("/api/articles", {
    query: {
      category: category || undefined,
      q: q ? String(q).trim() : undefined,
      page,
      pageSize,
    },
  });
}

export function fetchArticleDetail(slug) {
  return apiFetch(`/api/articles/${encodeURIComponent(String(slug || ""))}`);
}

export function fetchVideos({ category = "", format = "", q = "", page = 1, pageSize = 9 } = {}) {
  return apiFetch("/api/videos", {
    query: {
      category: category || undefined,
      format: format || undefined,
      q: q ? String(q).trim() : undefined,
      page,
      pageSize,
    },
  });
}

export function fetchVideoDetail(slug) {
  return apiFetch(`/api/videos/${encodeURIComponent(String(slug || ""))}`);
}
