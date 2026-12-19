import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { STAFF_PERMISSIONS } from "../src/contracts/admin.js";
import { hasPermission } from "../src/lib/adminAuth.js";
import { createAdminOpsService } from "../src/services/adminOpsService.js";

function createFakeOpsRepository() {
  const orders = new Map([
    [
      "ord_1",
      {
        _id: "ord_1",
        orderNumber: "ENSO-2026-0001",
        status: "Confirmed",
        paymentMethod: "COD",
        deliveryZone: "inside_dhaka",
        deliveryVerified: false,
        subtotalBdt: 1450,
        deliveryFeeBdt: 70,
        totalBdt: 1520,
        items: [{ quantity: 1 }],
        customer: { name: "Nadia Karim", phone: "01700000000", city: "Dhaka" },
        isDemo: false,
        createdAt: new Date("2026-03-01T10:00:00.000Z"),
        updatedAt: new Date("2026-03-01T10:00:00.000Z"),
      },
    ],
  ]);

  const articles = new Map();
  const videos = new Map();
  const reviews = new Map([
    [
      "rev_1",
      {
        _id: "rev_1",
        productSlug: "organic-muslin-swaddle-set",
        reviewerName: "Farhana",
        rating: 5,
        title: "Soft weave",
        comment: "Very breathable for Dhaka summer nights.",
        verifiedPurchase: false,
        status: "pending",
        createdAt: new Date("2026-03-02T10:00:00.000Z"),
      },
    ],
  ]);

  const complaints = new Map([
    [
      "cmp_1",
      {
        _id: "cmp_1",
        referenceCode: "CMP-2026-1001",
        orderNumber: "ENSO-2026-0001",
        name: "Nadia Karim",
        email: "nadia@example.com",
        category: "delivery_delay",
        subject: "Parcel delayed by two days",
        description: "Courier has not arrived yet.",
        status: "submitted",
        customerMessage: "",
        internalNotes: "Initial intake note",
        createdAt: new Date("2026-03-03T10:00:00.000Z"),
      },
    ],
  ]);

  const returns = new Map([
    [
      "ret_1",
      {
        _id: "ret_1",
        referenceCode: "RET-2026-1001",
        orderNumber: "ENSO-2026-0001",
        name: "Nadia Karim",
        email: "nadia@example.com",
        reason: "size_issue",
        resolutionPreference: "refund",
        itemDetails: "1x swaddle set unopened",
        status: "submitted",
        eligibilityStatus: "within_window",
        customerMessage: "",
        approvedRefundBdt: null,
        internalNotes: "Check seal on arrival",
        createdAt: new Date("2026-03-04T10:00:00.000Z"),
      },
    ],
  ]);

  const contacts = new Map([
    [
      "cnt_1",
      {
        _id: "cnt_1",
        referenceCode: "MSG-2026-1001",
        name: "Tanvir",
        email: "tanvir@example.com",
        phone: "",
        subject: "Gift wrap availability",
        message: "Do you offer plain cotton ribbon gift wrapping?",
        status: "new",
        createdAt: new Date("2026-03-05T10:00:00.000Z"),
      },
    ],
  ]);

  let seq = 1;
  const paginate = (map) => {
    const items = [...map.values()];
    return { items, total: items.length };
  };

  return {
    async listOrders() {
      return paginate(orders);
    },
    async findOrderById(id) {
      return orders.get(id) || null;
    },
    async updateOrderById(id, updates) {
      const existing = orders.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates, updatedAt: new Date("2026-03-06T10:00:00.000Z") };
      orders.set(id, next);
      return next;
    },

    async listArticles() {
      return paginate(articles);
    },
    async findArticleBySlug(slug) {
      return [...articles.values()].find((a) => a.slug === slug) || null;
    },
    async findArticleById(id) {
      return articles.get(id) || null;
    },
    async createArticle(data) {
      const id = `art_${seq++}`;
      const doc = { _id: id, ...data };
      articles.set(id, doc);
      return doc;
    },
    async updateArticleById(id, updates) {
      const existing = articles.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      articles.set(id, next);
      return next;
    },

    async listVideos() {
      return paginate(videos);
    },
    async findVideoBySlug(slug) {
      return [...videos.values()].find((v) => v.slug === slug) || null;
    },
    async findVideoById(id) {
      return videos.get(id) || null;
    },
    async createVideo(data) {
      const id = `vid_${seq++}`;
      const doc = { _id: id, ...data };
      videos.set(id, doc);
      return doc;
    },
    async updateVideoById(id, updates) {
      const existing = videos.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      videos.set(id, next);
      return next;
    },

    async listReviews() {
      return paginate(reviews);
    },
    async updateReviewById(id, updates) {
      const existing = reviews.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      reviews.set(id, next);
      return next;
    },

    async listComplaints() {
      return paginate(complaints);
    },
    async updateComplaintById(id, updates) {
      const existing = complaints.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      complaints.set(id, next);
      return next;
    },

    async listReturns() {
      return paginate(returns);
    },
    async updateReturnById(id, updates) {
      const existing = returns.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      returns.set(id, next);
      return next;
    },

    async listContactMessages() {
      return paginate(contacts);
    },
    async updateContactById(id, updates) {
      const existing = contacts.get(id);
      if (!existing) return null;
      const next = { ...existing, ...updates };
      contacts.set(id, next);
      return next;
    },
  };
}

const FIXED_NOW = () => new Date("2026-03-10T12:00:00.000Z");

describe("Slices 14–16 RBAC permissions", () => {
  it("restricts editor to content drafts without publish, orders, or moderation access", () => {
    assert.equal(hasPermission("editor", STAFF_PERMISSIONS.CONTENT_READ), true);
    assert.equal(hasPermission("editor", STAFF_PERMISSIONS.CONTENT_WRITE), true);
    assert.equal(hasPermission("editor", STAFF_PERMISSIONS.CONTENT_PUBLISH), false);
    assert.equal(hasPermission("editor", STAFF_PERMISSIONS.ORDERS_READ), false);
    assert.equal(hasPermission("editor", STAFF_PERMISSIONS.MODERATION_READ), false);
  });

  it("grants support orders and moderation access without content write", () => {
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.ORDERS_READ), true);
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.ORDERS_WRITE), true);
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.MODERATION_READ), true);
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.MODERATION_WRITE), true);
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.CONTENT_WRITE), false);
    assert.equal(hasPermission("support", STAFF_PERMISSIONS.CONTENT_PUBLISH), false);
  });

  it("grants admin and owner full ops permissions while keeping staff:manage owner-only", () => {
    assert.equal(hasPermission("admin", STAFF_PERMISSIONS.CONTENT_PUBLISH), true);
    assert.equal(hasPermission("admin", STAFF_PERMISSIONS.ORDERS_WRITE), true);
    assert.equal(hasPermission("admin", STAFF_PERMISSIONS.MODERATION_WRITE), true);
    assert.equal(hasPermission("admin", STAFF_PERMISSIONS.STAFF_MANAGE), false);
    assert.equal(hasPermission("owner", STAFF_PERMISSIONS.STAFF_MANAGE), true);
  });
});

describe("Slice 14: Orders management", () => {
  it("auto-sets deliveryVerified to true when status transitions to Delivered", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const updated = await service.updateOrder("ord_1", { status: "Delivered" });
    assert.equal(updated.status, "Delivered");
    assert.equal(updated.deliveryVerified, true);
  });

  it("rejects unsupported order status with 422", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    await assert.rejects(
      () => service.updateOrder("ord_1", { status: "Shipped-Unknown" }),
      (err) => err.status === 422,
    );
  });
});

describe("Slice 15: Parents articles & YouTube videos CMS", () => {
  const validArticle = {
    title: "Warm Weather Muslin Guide",
    slug: "warm-weather-muslin-guide",
    excerpt: "Practical breathable cotton muslin advice for humid months in Bangladesh.",
    category: "newborn-care",
    readingTimeMinutes: 4,
    sections: [{ heading: "Weave weight", text: "Choose open cotton weaves." }],
    expertReviewed: false,
    status: "draft",
  };

  it("blocks editors from publishing articles (403) while allowing drafts", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const editor = { id: "st_ed", role: "editor" };

    const draft = await service.createArticle(validArticle, editor);
    assert.equal(draft.status, "draft");

    await assert.rejects(
      () => service.createArticle({ ...validArticle, slug: "another-guide", status: "published" }, editor),
      (err) => err.status === 403,
    );

    await assert.rejects(
      () => service.updateArticle(draft.id, { status: "published" }, editor),
      (err) => err.status === 403,
    );
  });

  it("rejects expertReviewed articles without reviewer name, credentials, and date (422)", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const admin = { id: "st_ad", role: "admin" };

    await assert.rejects(
      () =>
        service.createArticle(
          {
            ...validArticle,
            expertReviewed: true,
            reviewerName: "Dr. Example",
            reviewerCredentials: "",
            reviewedAt: "",
            status: "published",
          },
          admin,
        ),
      (err) => err.status === 422,
    );

    const published = await service.createArticle(
      {
        ...validArticle,
        expertReviewed: true,
        reviewerName: "Dr. Example",
        reviewerCredentials: "MBBS, DCH (Pediatrics)",
        reviewedAt: "2026-03-01",
        status: "published",
      },
      admin,
    );
    assert.equal(published.status, "published");
    assert.equal(published.expertReviewed, true);
    assert.equal(published.publishedAt, "2026-03-10T12:00:00.000Z");
  });

  it("validates official YouTube URLs, rejects unsafe hosts (422), and gates publish (403)", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const editor = { id: "st_ed", role: "editor" };
    const admin = { id: "st_ad", role: "admin" };

    await assert.rejects(
      () =>
        service.createVideo(
          {
            title: "Bad video host",
            slug: "bad-video-host",
            description: "Should fail because domain is not YouTube.",
            category: "demonstrations",
            format: "landscape",
            youtubeUrl: "https://evil.example.com/watch?v=dQw4w9WgXcQ",
            status: "draft",
          },
          admin,
        ),
      (err) => err.status === 422,
    );

    await assert.rejects(
      () =>
        service.createVideo(
          {
            title: "Muslin Demo",
            slug: "muslin-demo",
            description: "Calm demonstration of folding cotton muslin.",
            category: "demonstrations",
            format: "landscape",
            youtubeUrl: "https://youtu.be/dQw4w9WgXcQ",
            status: "published",
          },
          editor,
        ),
      (err) => err.status === 403,
    );

    const created = await service.createVideo(
      {
        title: "Muslin Demo",
        slug: "muslin-demo",
        description: "Calm demonstration of folding cotton muslin.",
        category: "demonstrations",
        format: "landscape",
        youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        status: "published",
      },
      admin,
    );
    assert.equal(created.youtubeId, "dQw4w9WgXcQ");
    assert.equal(created.status, "published");
  });
});

describe("Slice 16: Moderation & support queues", () => {
  it("moderates review status while ignoring any spoofed verifiedPurchase flag", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const updated = await service.moderateReview(
      "rev_1",
      { status: "approved", verifiedPurchase: true },
      { id: "st_sup", role: "support" },
    );
    assert.equal(updated.status, "approved");
    assert.equal(updated.verifiedPurchase, false);
  });

  it("updates complaints and returns with admin-only internalNotes and bounded refund amount", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });

    const complaint = await service.updateComplaint("cmp_1", {
      status: "under_review",
      customerMessage: "We are confirming courier pickup status.",
      internalNotes: "Escalated to Dhaka hub.",
    });
    assert.equal(complaint.status, "under_review");
    assert.equal(complaint.internalNotes, "Escalated to Dhaka hub.");

    await assert.rejects(
      () => service.updateReturn("ret_1", { approvedRefundBdt: 2000000 }),
      (err) => err.status === 422,
    );

    await assert.rejects(
      () => service.updateReturn("ret_1", { approvedRefundBdt: -50 }),
      (err) => err.status === 422,
    );

    const ret = await service.updateReturn("ret_1", {
      status: "approved",
      approvedRefundBdt: 1450,
      customerMessage: "Refund approved once pickup is verified.",
      internalNotes: "Approved after seal check.",
    });
    assert.equal(ret.status, "approved");
    assert.equal(ret.approvedRefundBdt, 1450);
    assert.equal(ret.internalNotes, "Approved after seal check.");
  });

  it("updates contact message status and rejects invalid status", async () => {
    const service = createAdminOpsService(createFakeOpsRepository(), { now: FIXED_NOW });
    const updated = await service.updateContactMessage("cnt_1", { status: "resolved" });
    assert.equal(updated.status, "resolved");

    await assert.rejects(
      () => service.updateContactMessage("cnt_1", { status: "archived" }),
      (err) => err.status === 422,
    );
  });
});
