import { apiFetch } from "./api";

export function fetchReviews({ productSlug = "", rating = "", verifiedOnly = false, page = 1, pageSize = 10 } = {}) {
  return apiFetch("/api/reviews", {
    query: {
      productSlug: productSlug || undefined,
      rating: rating || undefined,
      verifiedOnly: verifiedOnly ? true : undefined,
      page,
      pageSize,
    },
  });
}

export function submitReview(payload) {
  return apiFetch("/api/reviews", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function submitContactMessage(payload) {
  return apiFetch("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export const PUBLIC_SUPPORT_INFO = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  hours: process.env.NEXT_PUBLIC_SUPPORT_HOURS || "",
};
