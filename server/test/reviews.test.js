import assert from "node:assert/strict";
import test from "node:test";
import {
  parseCreateReviewPayload,
  parseReviewListQuery,
  toPublicReview,
} from "../src/lib/trustValidation.js";
import { createReviewService } from "../src/services/reviewService.js";

test("parseReviewListQuery and parseCreateReviewPayload validate inputs strictly", () => {
  assert.throws(
    () => parseReviewListQuery({ rating: "6" }),
    (err) => err.status === 422,
  );
  assert.throws(
    () =>
      parseCreateReviewPayload({
        productSlug: "swaddle-set",
        reviewerName: "A",
        rating: 0,
        comment: "short",
        orderNumber: "BAD-REF",
      }),
    (err) => err.status === 422 && err.fields.length >= 4,
  );
});

test("toPublicReview hides reviewerEmail, orderNumberRef, and disables verified badge for demos", () => {
  const pub = toPublicReview({
    _id: "rev_1",
    productSlug: "swaddle-set",
    reviewerName: "Nadia K.",
    reviewerEmail: "nadia@example.com",
    orderNumberRef: "EC-20261218-ABCDEF",
    rating: 5,
    title: "Breathable fabric",
    comment: "Stays soft after washing.",
    verifiedPurchase: true,
    isDemo: true,
    status: "approved",
  });
  assert.equal("reviewerEmail" in pub, false);
  assert.equal("orderNumberRef" in pub, false);
  assert.equal(pub.verifiedPurchase, false);
});

test("reviewService forces pending status and derives verifiedPurchase strictly on server", async () => {
  let saved = null;
  const service = createReviewService({
    async findApprovedReviews() {
      return { items: [], total: 0, summary: { averageRating: null, totalReviews: 0, verifiedCount: 0 } };
    },
    async findQualifyingOrderForReview({ orderNumber }) {
      return orderNumber === "EC-20261218-AABBCC" ? { _id: "ord_1" } : null;
    },
    async createReview(doc) {
      saved = doc;
      return { ...doc, _id: "rev_new" };
    },
  });

  const verifiedRes = await service.submitReview({
    productSlug: "swaddle-set",
    reviewerName: "Farhana",
    reviewerEmail: "farhana@example.com",
    orderNumber: "EC-20261218-AABBCC",
    rating: 5,
    comment: "Really calm fabric quality for Dhaka humidity.",
    status: "approved", // must be ignored!
  });
  assert.equal(verifiedRes.status, "pending");
  assert.equal(verifiedRes.verifiedPurchase, true);
  assert.equal(saved.status, "pending");

  const unverifiedRes = await service.submitReview({
    productSlug: "swaddle-set",
    reviewerName: "Tanvir",
    rating: 4,
    comment: "Good finish overall, sizing feels accurate.",
    verifiedPurchase: true, // client flag must be ignored!
  });
  assert.equal(unverifiedRes.verifiedPurchase, false);
  assert.equal(saved.verifiedPurchase, false);
});
