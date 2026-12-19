import assert from "node:assert/strict";
import test from "node:test";
import { STAFF_PERMISSIONS } from "../src/contracts/admin.js";
import {
  hashPassword,
  hasPermission,
  signStaffAccessToken,
  verifyBootstrapPasscode,
  verifyPassword,
  verifyStaffAccessToken,
} from "../src/lib/adminAuth.js";
import { createRequireStaffAuth, requirePermission } from "../src/middleware/requireStaff.js";
import { createAdminService } from "../src/services/adminService.js";

const TEST_SECRET = "test-admin-secret-key-9876543210";

function createFakeAdminRepo() {
  const staff = [];
  const products = [];
  const categories = [];
  const collections = [
    { _id: "col_1", slug: "infant", title: "Infant", titleBn: "নবজাতক", group: "primary", status: "published" },
  ];
  let seq = 1;

  return {
    staff,
    products,
    categories,
    async countStaffUsers() {
      return staff.length;
    },
    async findStaffByEmailWithPassword(email) {
      return staff.find((u) => u.email === email) || null;
    },
    async findStaffById(id) {
      return staff.find((u) => u._id === id) || null;
    },
    async listStaffUsers() {
      return [...staff];
    },
    async createStaffUser(data) {
      const doc = {
        _id: `st_${seq++}`,
        ...data,
        createdAt: new Date("2026-12-19T00:00:00.000Z"),
        updatedAt: new Date("2026-12-19T00:00:00.000Z"),
      };
      staff.push(doc);
      return doc;
    },
    async updateStaffById(id, updates) {
      const doc = staff.find((u) => u._id === id);
      if (!doc) return null;
      Object.assign(doc, updates);
      return doc;
    },
    async touchLastLogin(id, when) {
      const doc = staff.find((u) => u._id === id);
      if (doc) doc.lastLoginAt = when;
    },
    async getOverviewCounts() {
      return {
        products: {
          total: products.length,
          published: products.filter((p) => p.status === "published").length,
          draft: products.filter((p) => p.status === "draft").length,
          archived: products.filter((p) => p.status === "archived").length,
          outOfStock: products.filter((p) => p.status === "published" && !p.isAvailable).length,
        },
        orders: { total: 2 },
        reviews: { pending: 1 },
        complaints: { open: 1 },
        returns: { open: 0 },
        contactMessages: { unread: 3 },
      };
    },
    async listAdminProducts({ q = "", status = "all", skip = 0, pageSize = 12 }) {
      const needle = q.toLowerCase();
      const filtered = products.filter((p) => {
        if (status !== "all" && p.status !== status) return false;
        if (needle && !`${p.name} ${p.slug} ${p.categoryName}`.toLowerCase().includes(needle)) {
          return false;
        }
        return true;
      });
      return { items: filtered.slice(skip, skip + pageSize), total: filtered.length };
    },
    async findProductById(id) {
      return products.find((p) => p._id === id) || null;
    },
    async findProductBySlug(slug) {
      return products.find((p) => p.slug === slug) || null;
    },
    async createProduct(data) {
      const doc = {
        _id: `prd_${seq++}`,
        ...data,
        createdAt: new Date("2026-12-19T00:00:00.000Z"),
        updatedAt: new Date("2026-12-19T00:00:00.000Z"),
      };
      products.push(doc);
      return doc;
    },
    async updateProductById(id, updates) {
      const doc = products.find((p) => p._id === id);
      if (!doc) return null;
      Object.assign(doc, updates, { updatedAt: new Date("2026-12-19T01:00:00.000Z") });
      return doc;
    },
    async listCategories() {
      return [...categories];
    },
    async createCategory(data) {
      const doc = { _id: `cat_${seq++}`, ...data };
      categories.push(doc);
      return doc;
    },
    async listCollections() {
      return [...collections];
    },
  };
}

test("scrypt password hashing verifies accurately and never stores plaintext", async () => {
  const hash = await hashPassword("StrongPassphrase!123");
  assert.ok(hash.startsWith("scrypt$"));
  assert.equal(hash.includes("StrongPassphrase"), false);
  assert.equal(await verifyPassword("StrongPassphrase!123", hash), true);
  assert.equal(await verifyPassword("WrongPassword!123", hash), false);
});

test("RBAC permission matrix restricts publish and staff management appropriately", () => {
  assert.equal(hasPermission("owner", STAFF_PERMISSIONS.STAFF_MANAGE), true);
  assert.equal(hasPermission("admin", STAFF_PERMISSIONS.STAFF_MANAGE), false);
  assert.equal(hasPermission("admin", STAFF_PERMISSIONS.CATALOG_PUBLISH), true);
  assert.equal(hasPermission("editor", STAFF_PERMISSIONS.CATALOG_WRITE), true);
  assert.equal(hasPermission("editor", STAFF_PERMISSIONS.CATALOG_PUBLISH), false);
  assert.equal(hasPermission("support", STAFF_PERMISSIONS.CATALOG_WRITE), false);
});

test("first-run setup honors env passcode override and locks permanently once claimed", async () => {
  const repo = createFakeAdminRepo();
  const serviceWithPasscode = createAdminService(repo, {
    tokenSecret: TEST_SECRET,
    envBootstrapPasscode: "launch-secret-99",
  });

  const before = await serviceWithPasscode.getAuthStatus();
  assert.equal(before.needsSetup, true);
  assert.equal(before.envPasscodeConfigured, true);
  assert.equal(verifyBootstrapPasscode("wrong", "launch-secret-99"), false);

  await assert.rejects(
    () =>
      serviceWithPasscode.setupInitialOwner({
        name: "Owner",
        email: "owner@enso.example",
        password: "LongEnoughPassword1",
        bootstrapPasscode: "wrong",
      }),
    (err) => err.status === 403,
  );

  const created = await serviceWithPasscode.setupInitialOwner({
    name: "Owner",
    email: "owner@enso.example",
    password: "LongEnoughPassword1",
    bootstrapPasscode: "launch-secret-99",
  });
  assert.equal(created.staff.role, "owner");
  assert.equal("passwordHash" in created.staff, false);

  const after = await serviceWithPasscode.getAuthStatus();
  assert.equal(after.needsSetup, false);

  await assert.rejects(
    () =>
      serviceWithPasscode.setupInitialOwner({
        name: "Attacker",
        email: "evil@enso.example",
        password: "LongEnoughPassword1",
        bootstrapPasscode: "launch-secret-99",
      }),
    (err) => err.status === 409,
  );
});

test("requireStaffAuth rejects deactivated users and requirePermission blocks unauthorized roles", async () => {
  const repo = createFakeAdminRepo();
  const service = createAdminService(repo, { tokenSecret: TEST_SECRET, envBootstrapPasscode: "" });
  const owner = await service.setupInitialOwner({
    name: "Owner",
    email: "owner@enso.example",
    password: "OwnerPassword!234",
  });

  const editor = await service.createStaffAccount({
    name: "Editor User",
    email: "editor@enso.example",
    password: "EditorPassword!234",
    role: "editor",
  });

  const editorToken = signStaffAccessToken(
    { id: editor.id, email: editor.email, role: editor.role },
    TEST_SECRET,
  );
  assert.ok(verifyStaffAccessToken(editorToken, TEST_SECRET));

  const requireAuth = createRequireStaffAuth(repo, { tokenSecret: TEST_SECRET });
  const req = { headers: { authorization: `Bearer ${editorToken}` } };
  await new Promise((resolve, reject) => {
    requireAuth(req, {}, (err) => (err ? reject(err) : resolve()));
  });
  assert.equal(req.staff.role, "editor");

  // RBAC check blocks editor from staff:manage
  const checkStaffManage = requirePermission(STAFF_PERMISSIONS.STAFF_MANAGE);
  await new Promise((resolve) => {
    checkStaffManage(req, {}, (err) => {
      assert.equal(err.status, 403);
      resolve();
    });
  });

  // Deactivating editor immediately invalidates their Bearer token
  await service.updateStaffAccount(editor.id, { isActive: false }, owner.staff);
  await new Promise((resolve) => {
    requireAuth(req, {}, (err) => {
      assert.equal(err.status, 401);
      resolve();
    });
  });
});

test("catalog admin enforces draft-only for editors, source authorization for publish, and safe archiving", async () => {
  const repo = createFakeAdminRepo();
  const service = createAdminService(repo, { tokenSecret: TEST_SECRET, envBootstrapPasscode: "" });
  const owner = await service.setupInitialOwner({
    name: "Owner",
    email: "owner@enso.example",
    password: "OwnerPassword!234",
  });
  const editor = await service.createStaffAccount({
    name: "Editor",
    email: "editor@enso.example",
    password: "EditorPassword!234",
    role: "editor",
  });

  const baseProduct = {
    name: "Soft Bamboo Bib Set",
    slug: "soft-bamboo-bib-set",
    shortDescription: "Absorbent two-piece bamboo feeding bib set for infants.",
    priceBdt: 680,
    categorySlug: "feeding",
    categoryName: "Feeding",
    collections: ["infant"],
    stockQuantity: 18,
    isAvailable: true,
    catalogSource: "owner_original",
    sourceAuthorized: true,
    images: [{ url: "https://cdn.example.com/bib.jpg", alt: "Bamboo bib set" }],
  };

  // Editor cannot publish directly
  await assert.rejects(
    () => service.createProduct({ ...baseProduct, status: "published" }, editor),
    (err) => err.status === 403,
  );

  // Editor can create draft
  const draft = await service.createProduct({ ...baseProduct, status: "draft" }, editor);
  assert.equal(draft.status, "draft");
  assert.equal(draft.approvedByAdminId, null);

  // Owner cannot publish without sourceAuthorized === true
  await assert.rejects(
    () =>
      service.updateProduct(
        draft.id,
        { status: "published", sourceAuthorized: false },
        owner.staff,
      ),
    (err) => err.status === 422,
  );

  // Owner publishes with verified source authorization
  const published = await service.updateProduct(
    draft.id,
    { status: "published", sourceAuthorized: true },
    owner.staff,
  );
  assert.equal(published.status, "published");
  assert.equal(published.approvedByAdminId, owner.staff.id);
  assert.ok(published.publishedAt);

  // Reject unsafe javascript: image URL
  await assert.rejects(
    () =>
      service.createProduct(
        {
          ...baseProduct,
          slug: "bad-image-product",
          status: "draft",
          images: [{ url: "javascript:alert(1)", alt: "Bad" }],
        },
        owner.staff,
      ),
    (err) => err.status === 422,
  );

  // Archive preserves record safely instead of hard-deleting
  const archived = await service.archiveProduct(draft.id);
  assert.equal(archived.status, "archived");
  assert.equal(archived.isAvailable, false);
  assert.equal(repo.products.length, 1);

  const overview = await service.getOverview();
  assert.equal(overview.products.total, 1);
  assert.equal(overview.products.archived, 1);
});
