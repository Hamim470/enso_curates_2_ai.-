"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ADMIN_COLLECTIONS,
  ADMIN_SOURCE_OPTIONS,
  archiveAdminProduct,
  createAdminProduct,
  createAdminStaff,
  fetchAdminAuthStatus,
  fetchAdminOverview,
  fetchAdminProducts,
  fetchAdminStaff,
  loginStaff,
  setupInitialOwner,
  updateAdminProduct,
  updateAdminStaff,
} from "@/lib/admin";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import { AdminContentPanel, AdminModerationPanel, AdminOrdersPanel } from "./AdminOpsPanels";
import Breadcrumbs from "./Breadcrumbs";
import { ErrorState, LoadingState, SuccessNotice } from "./StatePanels";

const EMPTY_PRODUCT_FORM = {
  id: "",
  name: "",
  nameBn: "",
  slug: "",
  shortDescription: "",
  priceBdt: "",
  compareAtPriceBdt: "",
  categorySlug: "essentials",
  categoryName: "Essentials",
  collections: ["infant"],
  stockQuantity: "10",
  isAvailable: true,
  offerLabel: "",
  catalogSource: "owner_original",
  sourceReference: "",
  sourceAuthorized: false,
  status: "draft",
  imageUrl: "",
  imageAlt: "",
};

function formatBdt(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

export default function AdminWorkspace() {
  const [authStatus, setAuthStatus] = useState("loading"); // loading | ready | error
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envPasscodeConfigured, setEnvPasscodeConfigured] = useState(false);
  const [token, setToken] = useState(""); // Memory-only Bearer token (never localStorage).
  const [staff, setStaff] = useState(null);
  const [globalError, setGlobalError] = useState(null);
  const [notice, setNotice] = useState("");

  // Auth forms
  const [setupForm, setSetupForm] = useState({
    name: "",
    email: "",
    password: "",
    bootstrapPasscode: "",
  });
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [authBusy, setAuthBusy] = useState(false);
  const [authErrors, setAuthErrors] = useState({});

  // Workspace state
  const [activeTab, setActiveTab] = useState("overview"); // overview | products | staff
  const [overview, setOverview] = useState(null);
  const [products, setProducts] = useState([]);
  const [productQuery, setProductQuery] = useState("");
  const [productStatus, setProductStatus] = useState("all");
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [productErrors, setProductErrors] = useState({});
  const [productBusy, setProductBusy] = useState(false);

  const [staffList, setStaffList] = useState([]);
  const [newStaffForm, setNewStaffForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "editor",
  });
  const [staffErrors, setStaffErrors] = useState({});
  const [staffBusy, setStaffBusy] = useState(false);

  const canWriteCatalog = Boolean(staff?.permissions?.includes("catalog:write"));
  const canPublishCatalog = Boolean(staff?.permissions?.includes("catalog:publish"));
  const canReadOrders = Boolean(staff?.permissions?.includes("orders:read"));
  const canWriteOrders = Boolean(staff?.permissions?.includes("orders:write"));
  const canReadContent = Boolean(staff?.permissions?.includes("content:read"));
  const canWriteContent = Boolean(staff?.permissions?.includes("content:write"));
  const canPublishContent = Boolean(staff?.permissions?.includes("content:publish"));
  const canReadModeration = Boolean(staff?.permissions?.includes("moderation:read"));
  const canWriteModeration = Boolean(staff?.permissions?.includes("moderation:write"));
  const canManageStaff = Boolean(staff?.permissions?.includes("staff:manage"));

  const handleOpsNotice = useCallback((message) => {
    setGlobalError(null);
    setNotice(message);
  }, []);

  const handleOpsError = useCallback((message, requestId) => {
    setNotice("");
    setGlobalError({ message, requestId });
  }, []);

  const loadAuthStatus = useCallback(async () => {
    setAuthStatus("loading");
    setGlobalError(null);
    const result = await fetchAdminAuthStatus();
    if (!result.ok || result.body.success !== true) {
      setAuthStatus("error");
      setGlobalError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not reach the admin authentication service.",
        requestId: result.requestId,
      });
      return;
    }
    setNeedsSetup(Boolean(result.body.data?.needsSetup));
    setEnvPasscodeConfigured(Boolean(result.body.data?.envPasscodeConfigured));
    setAuthStatus("ready");
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const loadOverview = useCallback(async (authToken) => {
    const result = await fetchAdminOverview(authToken);
    if (result.ok && result.body.success === true) {
      setOverview(result.body.data);
    }
  }, []);

  const loadProducts = useCallback(async (authToken, q = productQuery, status = productStatus) => {
    const result = await fetchAdminProducts(authToken, { q, status, pageSize: 24 });
    if (result.ok && result.body.success === true) {
      setProducts(Array.isArray(result.body.data?.items) ? result.body.data.items : []);
    }
  }, [productQuery, productStatus]);

  const loadStaff = useCallback(async (authToken) => {
    const result = await fetchAdminStaff(authToken);
    if (result.ok && result.body.success === true) {
      setStaffList(Array.isArray(result.body.data?.items) ? result.body.data.items : []);
    }
  }, []);

  useEffect(() => {
    if (!token || !staff) return;
    loadOverview(token);
    loadProducts(token, productQuery, productStatus);
    if (staff.permissions?.includes("staff:manage")) {
      loadStaff(token);
    }
  }, [token, staff, loadOverview, loadProducts, loadStaff, productQuery, productStatus]);

  async function handleSetup(event) {
    event.preventDefault();
    setAuthBusy(true);
    setAuthErrors({});
    setGlobalError(null);
    const result = await setupInitialOwner(setupForm);
    setAuthBusy(false);

    if (!result.ok || result.body.success !== true) {
      setAuthErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setGlobalError({
        message:
          result.body.success === false ? result.body.error.message : "Initial setup failed.",
        requestId: result.requestId,
      });
      return;
    }

    setToken(result.body.data.accessToken);
    setStaff(result.body.data.staff);
    setNeedsSetup(false);
    setSetupForm({ name: "", email: "", password: "", bootstrapPasscode: "" });
    setNotice("Owner account created and initial setup is now locked.");
  }

  async function handleLogin(event) {
    event.preventDefault();
    setAuthBusy(true);
    setAuthErrors({});
    setGlobalError(null);
    const result = await loginStaff(loginForm);
    setAuthBusy(false);

    if (!result.ok || result.body.success !== true) {
      setAuthErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setGlobalError({
        message: result.body.success === false ? result.body.error.message : "Sign-in failed.",
        requestId: result.requestId,
      });
      return;
    }

    setToken(result.body.data.accessToken);
    setStaff(result.body.data.staff);
    setLoginForm({ email: "", password: "" });
    setNotice("");
  }

  function handleSignOut() {
    setToken("");
    setStaff(null);
    setOverview(null);
    setProducts([]);
    setStaffList([]);
    setActiveTab("overview");
    setProductFormOpen(false);
    setGlobalError(null);
    setNotice("Signed out safely. In-memory session cleared.");
  }

  function openNewProduct() {
    setProductErrors({});
    setGlobalError(null);
    setProductForm(EMPTY_PRODUCT_FORM);
    setProductFormOpen(true);
  }

  function openEditProduct(product) {
    setProductErrors({});
    setGlobalError(null);
    setProductForm({
      id: product.id,
      name: product.name || "",
      nameBn: product.nameBn || "",
      slug: product.slug || "",
      shortDescription: product.shortDescription || "",
      priceBdt: String(product.priceBdt ?? ""),
      compareAtPriceBdt: product.compareAtPriceBdt ? String(product.compareAtPriceBdt) : "",
      categorySlug: product.categorySlug || "essentials",
      categoryName: product.categoryName || "Essentials",
      collections: Array.isArray(product.collections) ? product.collections : [],
      stockQuantity: String(product.stockQuantity ?? 0),
      isAvailable: Boolean(product.isAvailable),
      offerLabel: product.offerLabel || "",
      catalogSource: product.catalogSource || "owner_original",
      sourceReference: product.sourceReference || "",
      sourceAuthorized: Boolean(product.sourceAuthorized),
      status: product.status || "draft",
      imageUrl: product.images?.[0]?.url || "",
      imageAlt: product.images?.[0]?.alt || "",
    });
    setProductFormOpen(true);
  }

  async function handleSaveProduct(event) {
    event.preventDefault();
    setProductBusy(true);
    setProductErrors({});
    setGlobalError(null);
    setNotice("");

    const payload = {
      name: productForm.name,
      nameBn: productForm.nameBn,
      slug: productForm.slug,
      shortDescription: productForm.shortDescription,
      priceBdt: Number(productForm.priceBdt),
      compareAtPriceBdt: productForm.compareAtPriceBdt === "" ? null : Number(productForm.compareAtPriceBdt),
      categorySlug: productForm.categorySlug,
      categoryName: productForm.categoryName,
      collections: productForm.collections,
      stockQuantity: Number(productForm.stockQuantity || 0),
      isAvailable: Boolean(productForm.isAvailable),
      offerLabel: productForm.offerLabel,
      catalogSource: productForm.catalogSource,
      sourceReference: productForm.sourceReference,
      sourceAuthorized: Boolean(productForm.sourceAuthorized),
      status: canPublishCatalog ? productForm.status : "draft",
      images: productForm.imageUrl.trim()
        ? [{ url: productForm.imageUrl.trim(), alt: productForm.imageAlt.trim() || productForm.name }]
        : [],
    };

    const result = productForm.id
      ? await updateAdminProduct(token, productForm.id, payload)
      : await createAdminProduct(token, payload);

    setProductBusy(false);

    if (!result.ok || result.body.success !== true) {
      setProductErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setGlobalError({
        message:
          result.body.success === false ? result.body.error.message : "Could not save product.",
        requestId: result.requestId,
      });
      return;
    }

    setProductFormOpen(false);
    setNotice(productForm.id ? "Product updated." : "Product created.");
    await Promise.all([loadProducts(token), loadOverview(token)]);
  }

  async function handleArchiveProduct(id) {
    setGlobalError(null);
    const result = await archiveAdminProduct(token, id);
    if (!result.ok || result.body.success !== true) {
      setGlobalError({
        message:
          result.body.success === false ? result.body.error.message : "Could not archive product.",
        requestId: result.requestId,
      });
      return;
    }
    setNotice("Product archived safely (order history preserved).");
    await Promise.all([loadProducts(token), loadOverview(token)]);
  }

  async function handleCreateStaff(event) {
    event.preventDefault();
    setStaffBusy(true);
    setStaffErrors({});
    setGlobalError(null);
    const result = await createAdminStaff(token, newStaffForm);
    setStaffBusy(false);

    if (!result.ok || result.body.success !== true) {
      setStaffErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setGlobalError({
        message:
          result.body.success === false ? result.body.error.message : "Could not create staff user.",
        requestId: result.requestId,
      });
      return;
    }

    setNewStaffForm({ name: "", email: "", password: "", role: "editor" });
    setNotice("Staff account created.");
    await loadStaff(token);
  }

  async function handleToggleStaffActive(member) {
    const result = await updateAdminStaff(token, member.id, { isActive: !member.isActive });
    if (!result.ok || result.body.success !== true) {
      setGlobalError({
        message:
          result.body.success === false ? result.body.error.message : "Could not update staff account.",
        requestId: result.requestId,
      });
      return;
    }
    setNotice(`${member.name} is now ${result.body.data.isActive ? "active" : "inactive"}.`);
    await loadStaff(token);
  }

  function toggleCollection(slug) {
    setProductForm((prev) => {
      const exists = prev.collections.includes(slug);
      return {
        ...prev,
        collections: exists
          ? prev.collections.filter((c) => c !== slug)
          : [...prev.collections, slug],
      };
    });
  }

  if (authStatus === "loading") {
    return <LoadingState label="Checking staff authentication status..." />;
  }

  if (!token || !staff) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6 lg:py-16">
        <Breadcrumbs items={[{ label: "Staff Admin" }]} />
        <header className="mt-6">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">Protected workspace</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
            {needsSetup ? "Claim initial owner account" : "Staff sign in"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {needsSetup
              ? "No staff accounts exist yet. Create the first owner account to lock initial setup."
              : "Sign in with your staff email and password. Sessions stay strictly in memory."}
          </p>
        </header>

        {notice && (
          <div className="mt-5">
            <SuccessNotice message={notice} />
          </div>
        )}
        {globalError && (
          <div className="mt-5">
            <ErrorState
              title="Authentication error"
              message={globalError.message}
              requestId={globalError.requestId}
              onRetry={authStatus === "error" ? loadAuthStatus : undefined}
            />
          </div>
        )}

        {needsSetup ? (
          <form
            onSubmit={handleSetup}
            noValidate
            className="mt-6 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6"
          >
            <div>
              <label htmlFor="setup-name" className="block text-xs font-semibold text-[var(--color-ink)]">Full name *</label>
              <input id="setup-name" type="text" required value={setupForm.name} onChange={(e) => setSetupForm((p) => ({ ...p, name: e.target.value }))} {...getFieldAriaProps("name", authErrors)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {authErrors.name && <p id="name-error" className="mt-1 text-xs text-[var(--color-error)]">{authErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="setup-email" className="block text-xs font-semibold text-[var(--color-ink)]">Owner email *</label>
              <input id="setup-email" type="email" required value={setupForm.email} onChange={(e) => setSetupForm((p) => ({ ...p, email: e.target.value }))} {...getFieldAriaProps("email", authErrors)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {authErrors.email && <p id="email-error" className="mt-1 text-xs text-[var(--color-error)]">{authErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="setup-password" className="block text-xs font-semibold text-[var(--color-ink)]">Password (10+ characters) *</label>
              <input id="setup-password" type="password" required value={setupForm.password} onChange={(e) => setSetupForm((p) => ({ ...p, password: e.target.value }))} {...getFieldAriaProps("password", authErrors)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {authErrors.password && <p id="password-error" className="mt-1 text-xs text-[var(--color-error)]">{authErrors.password}</p>}
            </div>
            {envPasscodeConfigured && (
              <div>
                <label htmlFor="setup-passcode" className="block text-xs font-semibold text-[var(--color-ink)]">Bootstrap passcode *</label>
                <input id="setup-passcode" type="password" required value={setupForm.bootstrapPasscode} onChange={(e) => setSetupForm((p) => ({ ...p, bootstrapPasscode: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              </div>
            )}
            <button type="submit" disabled={authBusy} className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60">
              {authBusy ? "Creating owner..." : "Create owner account"}
            </button>
          </form>
        ) : (
          <form
            onSubmit={handleLogin}
            noValidate
            className="mt-6 space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6"
          >
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--color-ink)]">Email *</label>
              <input id="login-email" type="email" required value={loginForm.email} onChange={(e) => setLoginForm((p) => ({ ...p, email: e.target.value }))} {...getFieldAriaProps("email", authErrors)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {authErrors.email && <p id="email-error" className="mt-1 text-xs text-[var(--color-error)]">{authErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--color-ink)]">Password *</label>
              <input id="login-password" type="password" required value={loginForm.password} onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))} {...getFieldAriaProps("password", authErrors)} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {authErrors.password && <p id="password-error" className="mt-1 text-xs text-[var(--color-error)]">{authErrors.password}</p>}
            </div>
            <button type="submit" disabled={authBusy} className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60">
              {authBusy ? "Signing in..." : "Sign in"}
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: "Staff Admin" }]} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Signed in as {staff.name} · Role: <span className="capitalize">{staff.role}</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
            Admin Workspace
          </h1>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex min-h-[40px] items-center rounded-md border border-[var(--color-border-strong)] px-4 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
        >
          Sign out
        </button>
      </header>

      <div role="tablist" aria-label="Admin sections" className="mt-6 flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-3">
        {[
          { id: "overview", label: "Overview" },
          { id: "products", label: "Products" },
          ...(canReadOrders ? [{ id: "orders", label: "Orders" }] : []),
          ...(canReadContent ? [{ id: "content", label: "Content" }] : []),
          ...(canReadModeration ? [{ id: "moderation", label: "Moderation" }] : []),
          ...(canManageStaff ? [{ id: "staff", label: "Staff" }] : []),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[38px] rounded-md px-4 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-[var(--color-accent)] text-white"
                : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="mt-5">
          <SuccessNotice message={notice} />
        </div>
      )}
      {globalError && (
        <div className="mt-5">
          <ErrorState
            title="Action failed"
            message={globalError.message}
            requestId={globalError.requestId}
          />
        </div>
      )}

      {activeTab === "overview" && (
        <section className="mt-8 space-y-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: "Total products", value: overview?.products?.total ?? 0 },
              { label: "Published", value: overview?.products?.published ?? 0 },
              { label: "Drafts", value: overview?.products?.draft ?? 0 },
              { label: "Orders", value: overview?.orders?.total ?? 0 },
              { label: "Pending reviews", value: overview?.reviews?.pending ?? 0 },
              { label: "Open support", value: (overview?.complaints?.open ?? 0) + (overview?.returns?.open ?? 0) },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
                <p className="text-xs text-[var(--color-ink-muted)]">{stat.label}</p>
                <p className="mt-2 font-display text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
              Role-gated operations active
            </h2>
            <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
              Catalog management, order fulfillment, Parents articles &amp; YouTube video CMS, and
              review, complaint, return, and contact moderation queues are active based on your
              assigned staff role.
            </p>
          </div>
        </section>
      )}

      {activeTab === "products" && (
        <section className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                aria-label="Search admin products"
                placeholder="Search name, slug, or category..."
                value={productQuery}
                onChange={(e) => setProductQuery(e.target.value)}
                className="h-10 w-64 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              />
              <select
                aria-label="Filter by product status"
                value={productStatus}
                onChange={(e) => setProductStatus(e.target.value)}
                className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            {canWriteCatalog && (
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-accent)] px-4 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
              >
                New product
              </button>
            )}
          </div>

          {productFormOpen && (
            <form
              onSubmit={handleSaveProduct}
              noValidate
              className="space-y-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                  {productForm.id ? "Edit product" : "Create product"}
                </h2>
                <button
                  type="button"
                  onClick={() => setProductFormOpen(false)}
                  className="text-xs font-medium text-[var(--color-ink-secondary)] hover:underline"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor="prd-name" className="block text-xs font-semibold">Name *</label>
                  <input id="prd-name" type="text" required value={productForm.name} onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                  {productErrors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{productErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="prd-slug" className="block text-xs font-semibold">Slug *</label>
                  <input id="prd-slug" type="text" required placeholder="organic-muslin-swaddle" value={productForm.slug} onChange={(e) => setProductForm((p) => ({ ...p, slug: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs" />
                  {productErrors.slug && <p className="mt-1 text-xs text-[var(--color-error)]">{productErrors.slug}</p>}
                </div>
                <div>
                  <label htmlFor="prd-price" className="block text-xs font-semibold">Price (BDT) *</label>
                  <input id="prd-price" type="number" min={0} required value={productForm.priceBdt} onChange={(e) => setProductForm((p) => ({ ...p, priceBdt: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm tabular-nums" />
                  {productErrors.priceBdt && <p className="mt-1 text-xs text-[var(--color-error)]">{productErrors.priceBdt}</p>}
                </div>
                <div>
                  <label htmlFor="prd-cat-name" className="block text-xs font-semibold">Category name *</label>
                  <input id="prd-cat-name" type="text" required value={productForm.categoryName} onChange={(e) => setProductForm((p) => ({ ...p, categoryName: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="prd-cat-slug" className="block text-xs font-semibold">Category slug *</label>
                  <input id="prd-cat-slug" type="text" required value={productForm.categorySlug} onChange={(e) => setProductForm((p) => ({ ...p, categorySlug: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs" />
                </div>
                <div>
                  <label htmlFor="prd-stock" className="block text-xs font-semibold">Stock quantity *</label>
                  <input id="prd-stock" type="number" min={0} required value={productForm.stockQuantity} onChange={(e) => setProductForm((p) => ({ ...p, stockQuantity: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm tabular-nums" />
                </div>
              </div>

              <div>
                <label htmlFor="prd-short" className="block text-xs font-semibold">Short description *</label>
                <textarea id="prd-short" rows={2} required value={productForm.shortDescription} onChange={(e) => setProductForm((p) => ({ ...p, shortDescription: e.target.value }))} className="mt-1 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm" />
                {productErrors.shortDescription && <p className="mt-1 text-xs text-[var(--color-error)]">{productErrors.shortDescription}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="prd-source" className="block text-xs font-semibold">Catalog source *</label>
                  <select id="prd-source" value={productForm.catalogSource} onChange={(e) => setProductForm((p) => ({ ...p, catalogSource: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                    {ADMIN_SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="prd-image" className="block text-xs font-semibold">Image URL (optional)</label>
                  <input id="prd-image" type="url" placeholder="https://..." value={productForm.imageUrl} onChange={(e) => setProductForm((p) => ({ ...p, imageUrl: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                  {productErrors.images && <p className="mt-1 text-xs text-[var(--color-error)]">{productErrors.images}</p>}
                </div>
                <div>
                  <label htmlFor="prd-status" className="block text-xs font-semibold">Status</label>
                  <select
                    id="prd-status"
                    value={canPublishCatalog ? productForm.status : "draft"}
                    disabled={!canPublishCatalog}
                    onChange={(e) => setProductForm((p) => ({ ...p, status: e.target.value }))}
                    className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm disabled:opacity-60"
                  >
                    <option value="draft">Draft</option>
                    {canPublishCatalog && <option value="published">Published</option>}
                    {canPublishCatalog && <option value="archived">Archived</option>}
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {ADMIN_COLLECTIONS.map((col) => (
                  <label key={col.slug} className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs">
                    <input
                      type="checkbox"
                      checked={productForm.collections.includes(col.slug)}
                      onChange={() => toggleCollection(col.slug)}
                      className="accent-[var(--color-accent)]"
                    />
                    <span>{col.label}</span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-xs">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={productForm.isAvailable} onChange={(e) => setProductForm((p) => ({ ...p, isAvailable: e.target.checked }))} className="accent-[var(--color-accent)]" />
                  <span>Available for sale</span>
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={productForm.sourceAuthorized} onChange={(e) => setProductForm((p) => ({ ...p, sourceAuthorized: e.target.checked }))} className="accent-[var(--color-accent)]" />
                  <span>Verified source authorization confirmed (required to publish)</span>
                </label>
              </div>
              {productErrors.sourceAuthorized && (
                <p className="text-xs text-[var(--color-error)]">{productErrors.sourceAuthorized}</p>
              )}

              <button type="submit" disabled={productBusy} className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60">
                {productBusy ? "Saving..." : productForm.id ? "Save changes" : "Create product"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
                      No products match the current filter.
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--color-ink)]">{product.name}</p>
                        <p className="font-mono text-xs text-[var(--color-ink-muted)]">{product.slug}</p>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{formatBdt(product.priceBdt)}</td>
                      <td className="px-4 py-3 tabular-nums">{product.stockQuantity}</td>
                      <td className="px-4 py-3 capitalize">{product.status}</td>
                      <td className="px-4 py-3 text-xs text-[var(--color-ink-secondary)]">
                        {product.sourceAuthorized ? "Authorized" : "Pending"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {canWriteCatalog && (
                          <button type="button" onClick={() => openEditProduct(product)} className="mr-3 text-xs font-medium text-[var(--color-accent)] hover:underline">
                            Edit
                          </button>
                        )}
                        {canPublishCatalog && product.status !== "archived" && (
                          <button type="button" onClick={() => handleArchiveProduct(product.id)} className="text-xs font-medium text-[var(--color-error)] hover:underline">
                            Archive
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "orders" && canReadOrders && (
        <AdminOrdersPanel
          token={token}
          canWrite={canWriteOrders}
          onNotice={handleOpsNotice}
          onError={handleOpsError}
          onChanged={() => loadOverview(token)}
        />
      )}

      {activeTab === "content" && canReadContent && (
        <AdminContentPanel
          token={token}
          canWrite={canWriteContent}
          canPublish={canPublishContent}
          onNotice={handleOpsNotice}
          onError={handleOpsError}
        />
      )}

      {activeTab === "moderation" && canReadModeration && (
        <AdminModerationPanel
          token={token}
          canWrite={canWriteModeration}
          onNotice={handleOpsNotice}
          onError={handleOpsError}
          onChanged={() => loadOverview(token)}
        />
      )}

      {activeTab === "staff" && canManageStaff && (
        <section className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {staffList.map((member) => (
                  <tr key={member.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--color-ink)]">{member.name}</p>
                      <p className="text-xs text-[var(--color-ink-muted)]">{member.email}</p>
                    </td>
                    <td className="px-4 py-3 capitalize">{member.role}</td>
                    <td className="px-4 py-3">{member.isActive ? "Active" : "Inactive"}</td>
                    <td className="px-4 py-3 text-right">
                      {member.id !== staff.id && (
                        <button type="button" onClick={() => handleToggleStaffActive(member)} className="text-xs font-medium text-[var(--color-accent)] hover:underline">
                          {member.isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form onSubmit={handleCreateStaff} noValidate className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 lg:col-span-5">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
              Add staff member
            </h2>
            <div>
              <label htmlFor="st-name" className="block text-xs font-semibold">Name *</label>
              <input id="st-name" type="text" required value={newStaffForm.name} onChange={(e) => setNewStaffForm((p) => ({ ...p, name: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {staffErrors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{staffErrors.name}</p>}
            </div>
            <div>
              <label htmlFor="st-email" className="block text-xs font-semibold">Email *</label>
              <input id="st-email" type="email" required value={newStaffForm.email} onChange={(e) => setNewStaffForm((p) => ({ ...p, email: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {staffErrors.email && <p className="mt-1 text-xs text-[var(--color-error)]">{staffErrors.email}</p>}
            </div>
            <div>
              <label htmlFor="st-pass" className="block text-xs font-semibold">Temporary password (10+ chars) *</label>
              <input id="st-pass" type="password" required value={newStaffForm.password} onChange={(e) => setNewStaffForm((p) => ({ ...p, password: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {staffErrors.password && <p className="mt-1 text-xs text-[var(--color-error)]">{staffErrors.password}</p>}
            </div>
            <div>
              <label htmlFor="st-role" className="block text-xs font-semibold">Role *</label>
              <select id="st-role" value={newStaffForm.role} onChange={(e) => setNewStaffForm((p) => ({ ...p, role: e.target.value }))} className="mt-1 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                <option value="admin">Admin (can publish)</option>
                <option value="editor">Editor (drafts only)</option>
                <option value="support">Support (orders &amp; moderation)</option>
              </select>
            </div>
            <button type="submit" disabled={staffBusy} className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60">
              {staffBusy ? "Adding..." : "Create staff account"}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
