"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ARTICLE_CATEGORY_OPTIONS,
  COMPLAINT_STATUS_OPTIONS,
  CONTACT_STATUS_OPTIONS,
  ORDER_STATUS_OPTIONS,
  RETURN_STATUS_OPTIONS,
  REVIEW_STATUS_OPTIONS,
  VIDEO_CATEGORY_OPTIONS,
  createAdminArticle,
  createAdminVideo,
  fetchAdminArticles,
  fetchAdminComplaints,
  fetchAdminContactMessages,
  fetchAdminOrders,
  fetchAdminReturns,
  fetchAdminReviews,
  fetchAdminVideos,
  moderateAdminReview,
  updateAdminArticle,
  updateAdminComplaint,
  updateAdminContactMessage,
  updateAdminOrder,
  updateAdminReturn,
  updateAdminVideo,
} from "@/lib/adminOps";

function formatBdt(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function humanizeStatus(value) {
  return String(value || "").replace(/_/g, " ");
}

function getApiErrorMessage(result, fallback) {
  return result?.body?.success === false ? result.body.error.message : fallback;
}

/**
 * Slice 14: Orders management panel.
 */
export function AdminOrdersPanel({ token, canWrite, onNotice, onError, onChanged }) {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [draftStatuses, setDraftStatuses] = useState({});
  const [busyId, setBusyId] = useState("");

  const loadOrders = useCallback(async () => {
    const result = await fetchAdminOrders(token, { q: query, status: statusFilter });
    if (result.ok && result.body.success === true) {
      const items = Array.isArray(result.body.data?.items) ? result.body.data.items : [];
      setOrders(items);
      const nextDrafts = {};
      for (const order of items) nextDrafts[order.id] = order.status;
      setDraftStatuses(nextDrafts);
    } else {
      onError(getApiErrorMessage(result, "Could not load orders."), result.requestId);
    }
  }, [token, query, statusFilter, onError]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function handleSaveOrder(order) {
    const nextStatus = draftStatuses[order.id] || order.status;
    setBusyId(order.id);
    const result = await updateAdminOrder(token, order.id, { status: nextStatus });
    setBusyId("");
    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not update order."), result.requestId);
      return;
    }
    onNotice(`Order ${order.orderNumber} updated to ${result.body.data.status}.`);
    await loadOrders();
    if (onChanged) onChanged();
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Search order #, customer, or city..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-10 w-64 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
        />
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
        >
          <option value="all">All statuses</option>
          {ORDER_STATUS_OPTIONS.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
          <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Delivery</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
                  No orders match the current filter.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-medium text-[var(--color-ink)]">{order.orderNumber}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{order.paymentMethod} · {order.itemCount} item(s)</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[var(--color-ink)]">{order.customerName}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{order.customerCity} · {order.customerPhone}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatBdt(order.totalBdt)}</td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-secondary)]">
                    {order.deliveryVerified ? "Verified delivered" : humanizeStatus(order.deliveryZone)}
                  </td>
                  <td className="px-4 py-3">
                    {canWrite ? (
                      <select
                        aria-label={`Status for ${order.orderNumber}`}
                        value={draftStatuses[order.id] ?? order.status}
                        onChange={(e) =>
                          setDraftStatuses((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                      >
                        {ORDER_STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{order.status}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {canWrite && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => handleSaveOrder(order)}
                        className="text-xs font-medium text-[var(--color-accent)] hover:underline disabled:opacity-50"
                      >
                        {busyId === order.id ? "Saving..." : "Save"}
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
  );
}

const EMPTY_ARTICLE_FORM = {
  id: "",
  title: "",
  titleBn: "",
  slug: "",
  excerpt: "",
  category: "newborn-care",
  readingTimeMinutes: "4",
  coverImageUrl: "",
  sectionHeading: "",
  sectionText: "",
  expertReviewed: false,
  reviewerName: "",
  reviewerCredentials: "",
  reviewedAt: "",
  status: "draft",
};

const EMPTY_VIDEO_FORM = {
  id: "",
  title: "",
  titleBn: "",
  slug: "",
  description: "",
  category: "demonstrations",
  format: "landscape",
  youtubeUrl: "",
  status: "draft",
};

/**
 * Slice 15: Parents Articles & YouTube Videos CMS panel.
 */
export function AdminContentPanel({ token, canWrite, canPublish, onNotice, onError }) {
  const [subTab, setSubTab] = useState("articles");
  const [articles, setArticles] = useState([]);
  const [videos, setVideos] = useState([]);
  const [articleFormOpen, setArticleFormOpen] = useState(false);
  const [articleForm, setArticleForm] = useState(EMPTY_ARTICLE_FORM);
  const [videoFormOpen, setVideoFormOpen] = useState(false);
  const [videoForm, setVideoForm] = useState(EMPTY_VIDEO_FORM);
  const [busy, setBusy] = useState(false);

  const loadContent = useCallback(async () => {
    const [artRes, vidRes] = await Promise.all([
      fetchAdminArticles(token, {}),
      fetchAdminVideos(token, {}),
    ]);
    if (artRes.ok && artRes.body.success === true) {
      setArticles(Array.isArray(artRes.body.data?.items) ? artRes.body.data.items : []);
    }
    if (vidRes.ok && vidRes.body.success === true) {
      setVideos(Array.isArray(vidRes.body.data?.items) ? vidRes.body.data.items : []);
    }
  }, [token]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  function openEditArticle(article) {
    const firstSection = Array.isArray(article.sections) ? article.sections[0] : null;
    setArticleForm({
      id: article.id,
      title: article.title || "",
      titleBn: article.titleBn || "",
      slug: article.slug || "",
      excerpt: article.excerpt || "",
      category: article.category || "newborn-care",
      readingTimeMinutes: String(article.readingTimeMinutes || 4),
      coverImageUrl: article.coverImageUrl || "",
      sectionHeading: firstSection?.heading || "",
      sectionText: firstSection?.text || "",
      expertReviewed: Boolean(article.expertReviewed),
      reviewerName: article.reviewerName || "",
      reviewerCredentials: article.reviewerCredentials || "",
      reviewedAt: article.reviewedAt ? String(article.reviewedAt).slice(0, 10) : "",
      status: article.status || "draft",
    });
    setArticleFormOpen(true);
  }

  async function handleSaveArticle(event) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      title: articleForm.title,
      titleBn: articleForm.titleBn,
      slug: articleForm.slug,
      excerpt: articleForm.excerpt,
      category: articleForm.category,
      readingTimeMinutes: Number(articleForm.readingTimeMinutes || 4),
      coverImageUrl: articleForm.coverImageUrl,
      sections: [{ heading: articleForm.sectionHeading, text: articleForm.sectionText }],
      expertReviewed: Boolean(articleForm.expertReviewed),
      reviewerName: articleForm.reviewerName,
      reviewerCredentials: articleForm.reviewerCredentials,
      reviewedAt: articleForm.reviewedAt || null,
      status: canPublish ? articleForm.status : "draft",
    };
    const result = articleForm.id
      ? await updateAdminArticle(token, articleForm.id, payload)
      : await createAdminArticle(token, payload);
    setBusy(false);

    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not save article."), result.requestId);
      return;
    }
    setArticleFormOpen(false);
    setArticleForm(EMPTY_ARTICLE_FORM);
    onNotice(articleForm.id ? "Article updated." : "Article saved.");
    await loadContent();
  }

  function openEditVideo(video) {
    setVideoForm({
      id: video.id,
      title: video.title || "",
      titleBn: video.titleBn || "",
      slug: video.slug || "",
      description: video.description || "",
      category: video.category || "demonstrations",
      format: video.format || "landscape",
      youtubeUrl: video.youtubeId || "",
      status: video.status || "draft",
    });
    setVideoFormOpen(true);
  }

  async function handleSaveVideo(event) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      title: videoForm.title,
      titleBn: videoForm.titleBn,
      slug: videoForm.slug,
      description: videoForm.description,
      category: videoForm.category,
      format: videoForm.format,
      youtubeUrl: videoForm.youtubeUrl,
      status: canPublish ? videoForm.status : "draft",
    };
    const result = videoForm.id
      ? await updateAdminVideo(token, videoForm.id, payload)
      : await createAdminVideo(token, payload);
    setBusy(false);

    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not save video."), result.requestId);
      return;
    }
    setVideoFormOpen(false);
    setVideoForm(EMPTY_VIDEO_FORM);
    onNotice(videoForm.id ? "Video updated." : "Video saved.");
    await loadContent();
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {["articles", "videos"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`min-h-[36px] rounded-md border px-3.5 text-xs font-medium capitalize ${
                subTab === tab
                  ? "border-[var(--color-accent)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)]"
                  : "border-[var(--color-border)] text-[var(--color-ink-secondary)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {canWrite && subTab === "articles" && (
          <button
            type="button"
            onClick={() => {
              setArticleForm(EMPTY_ARTICLE_FORM);
              setArticleFormOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center rounded-md bg-[var(--color-accent)] px-4 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            New article
          </button>
        )}
        {canWrite && subTab === "videos" && (
          <button
            type="button"
            onClick={() => {
              setVideoForm(EMPTY_VIDEO_FORM);
              setVideoFormOpen(true);
            }}
            className="inline-flex min-h-[38px] items-center rounded-md bg-[var(--color-accent)] px-4 text-xs font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            New video
          </button>
        )}
      </div>

      {subTab === "articles" && (
        <div className="space-y-6">
          {articleFormOpen && (
            <form
              onSubmit={handleSaveArticle}
              className="space-y-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                  {articleForm.id ? "Edit article" : "Create article"}
                </h2>
                <button
                  type="button"
                  onClick={() => setArticleFormOpen(false)}
                  className="text-xs text-[var(--color-ink-secondary)] hover:underline"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Article title *"
                  value={articleForm.title}
                  onChange={(e) => setArticleForm((p) => ({ ...p, title: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="article-slug *"
                  value={articleForm.slug}
                  onChange={(e) => setArticleForm((p) => ({ ...p, slug: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs"
                />
                <select
                  value={articleForm.category}
                  onChange={(e) => setArticleForm((p) => ({ ...p, category: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {ARTICLE_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.label}</option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                required
                placeholder="Short excerpt (15–400 chars) *"
                value={articleForm.excerpt}
                onChange={(e) => setArticleForm((p) => ({ ...p, excerpt: e.target.value }))}
                className="w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Section heading"
                  value={articleForm.sectionHeading}
                  onChange={(e) => setArticleForm((p) => ({ ...p, sectionHeading: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                <select
                  value={canPublish ? articleForm.status : "draft"}
                  disabled={!canPublish}
                  onChange={(e) => setArticleForm((p) => ({ ...p, status: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm disabled:opacity-60"
                >
                  <option value="draft">Draft</option>
                  {canPublish && <option value="published">Published</option>}
                  {canPublish && <option value="archived">Archived</option>}
                </select>
              </div>
              <textarea
                rows={3}
                required
                placeholder="Article section body text *"
                value={articleForm.sectionText}
                onChange={(e) => setArticleForm((p) => ({ ...p, sectionText: e.target.value }))}
                className="w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={articleForm.expertReviewed}
                  onChange={(e) => setArticleForm((p) => ({ ...p, expertReviewed: e.target.checked }))}
                  className="accent-[var(--color-accent)]"
                />
                <span>Verified expert-reviewed article (requires reviewer details below)</span>
              </label>
              {articleForm.expertReviewed && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    placeholder="Reviewer name *"
                    value={articleForm.reviewerName}
                    onChange={(e) => setArticleForm((p) => ({ ...p, reviewerName: e.target.value }))}
                    className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Credentials *"
                    value={articleForm.reviewerCredentials}
                    onChange={(e) => setArticleForm((p) => ({ ...p, reviewerCredentials: e.target.value }))}
                    className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                  />
                  <input
                    type="date"
                    required
                    value={articleForm.reviewedAt}
                    onChange={(e) => setArticleForm((p) => ({ ...p, reviewedAt: e.target.value }))}
                    className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                  />
                </div>
              )}
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save article"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Review</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {articles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
                      No articles found.
                    </td>
                  </tr>
                ) : (
                  articles.map((article) => (
                    <tr key={article.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--color-ink)]">{article.title}</p>
                        <p className="font-mono text-xs text-[var(--color-ink-muted)]">{article.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">{humanizeStatus(article.category)}</td>
                      <td className="px-4 py-3 text-xs">
                        {article.expertReviewed ? `Verified: ${article.reviewerName}` : "Standard"}
                      </td>
                      <td className="px-4 py-3 capitalize">{article.status}</td>
                      <td className="px-4 py-3 text-right">
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => openEditArticle(article)}
                            className="text-xs font-medium text-[var(--color-accent)] hover:underline"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "videos" && (
        <div className="space-y-6">
          {videoFormOpen && (
            <form
              onSubmit={handleSaveVideo}
              className="space-y-4 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-subtle)] p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
                  {videoForm.id ? "Edit video" : "Create video"}
                </h2>
                <button
                  type="button"
                  onClick={() => setVideoFormOpen(false)}
                  className="text-xs text-[var(--color-ink-secondary)] hover:underline"
                >
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  type="text"
                  required
                  placeholder="Video title *"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm((p) => ({ ...p, title: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="video-slug *"
                  value={videoForm.slug}
                  onChange={(e) => setVideoForm((p) => ({ ...p, slug: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="YouTube URL or 11-char ID *"
                  value={videoForm.youtubeUrl}
                  onChange={(e) => setVideoForm((p) => ({ ...p, youtubeUrl: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                <select
                  value={videoForm.category}
                  onChange={(e) => setVideoForm((p) => ({ ...p, category: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {VIDEO_CATEGORY_OPTIONS.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={videoForm.format}
                  onChange={(e) => setVideoForm((p) => ({ ...p, format: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  <option value="landscape">Landscape (16:9)</option>
                  <option value="short">Short (9:16)</option>
                </select>
                <select
                  value={canPublish ? videoForm.status : "draft"}
                  disabled={!canPublish}
                  onChange={(e) => setVideoForm((p) => ({ ...p, status: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm disabled:opacity-60"
                >
                  <option value="draft">Draft</option>
                  {canPublish && <option value="published">Published</option>}
                  {canPublish && <option value="archived">Archived</option>}
                </select>
              </div>
              <textarea
                rows={2}
                required
                placeholder="Video description (10–2,000 chars) *"
                value={videoForm.description}
                onChange={(e) => setVideoForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[40px] items-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save video"}
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
            <table className="min-w-full divide-y divide-[var(--color-border)] text-left text-sm">
              <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold text-[var(--color-ink-secondary)]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Format</th>
                  <th className="px-4 py-3">YouTube ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] bg-[var(--color-canvas)]">
                {videos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
                      No videos found.
                    </td>
                  </tr>
                ) : (
                  videos.map((video) => (
                    <tr key={video.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--color-ink)]">{video.title}</p>
                        <p className="font-mono text-xs text-[var(--color-ink-muted)]">{video.slug}</p>
                      </td>
                      <td className="px-4 py-3 text-xs capitalize">{video.format}</td>
                      <td className="px-4 py-3 font-mono text-xs">{video.youtubeId}</td>
                      <td className="px-4 py-3 capitalize">{video.status}</td>
                      <td className="px-4 py-3 text-right">
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => openEditVideo(video)}
                            className="text-xs font-medium text-[var(--color-accent)] hover:underline"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * Slice 16: Moderation & Support queues panel (Reviews, Complaints, Returns, Inbox).
 */
export function AdminModerationPanel({ token, canWrite, onNotice, onError, onChanged }) {
  const [subTab, setSubTab] = useState("reviews");
  const [reviews, setReviews] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [returns, setReturns] = useState([]);
  const [messages, setMessages] = useState([]);
  const [edits, setEdits] = useState({});

  const loadQueues = useCallback(async () => {
    const [revRes, cmpRes, retRes, msgRes] = await Promise.all([
      fetchAdminReviews(token, {}),
      fetchAdminComplaints(token, {}),
      fetchAdminReturns(token, {}),
      fetchAdminContactMessages(token, {}),
    ]);
    if (revRes.ok && revRes.body.success === true) {
      setReviews(Array.isArray(revRes.body.data?.items) ? revRes.body.data.items : []);
    }
    if (cmpRes.ok && cmpRes.body.success === true) {
      setComplaints(Array.isArray(cmpRes.body.data?.items) ? cmpRes.body.data.items : []);
    }
    if (retRes.ok && retRes.body.success === true) {
      setReturns(Array.isArray(retRes.body.data?.items) ? retRes.body.data.items : []);
    }
    if (msgRes.ok && msgRes.body.success === true) {
      setMessages(Array.isArray(msgRes.body.data?.items) ? msgRes.body.data.items : []);
    }
  }, [token]);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  function getEdit(id, fallback) {
    return edits[id] || fallback;
  }

  function setEditField(id, fallback, field, value) {
    setEdits((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || fallback), [field]: value },
    }));
  }

  async function handleReviewAction(review, status) {
    const result = await moderateAdminReview(token, review.id, { status });
    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not update review."), result.requestId);
      return;
    }
    onNotice(`Review marked ${status}.`);
    await loadQueues();
    if (onChanged) onChanged();
  }

  async function handleSaveComplaint(item) {
    const draft = getEdit(item.id, {
      status: item.status,
      customerMessage: item.customerMessage || "",
      internalNotes: item.internalNotes || "",
    });
    const result = await updateAdminComplaint(token, item.id, draft);
    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not update complaint."), result.requestId);
      return;
    }
    onNotice(`Complaint ${item.referenceCode} updated.`);
    await loadQueues();
    if (onChanged) onChanged();
  }

  async function handleSaveReturn(item) {
    const draft = getEdit(item.id, {
      status: item.status,
      customerMessage: item.customerMessage || "",
      internalNotes: item.internalNotes || "",
      approvedRefundBdt: item.approvedRefundBdt ?? "",
    });
    const result = await updateAdminReturn(token, item.id, {
      ...draft,
      approvedRefundBdt: draft.approvedRefundBdt === "" ? null : Number(draft.approvedRefundBdt),
    });
    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not update return."), result.requestId);
      return;
    }
    onNotice(`Return ${item.referenceCode} updated.`);
    await loadQueues();
    if (onChanged) onChanged();
  }

  async function handleSaveContact(item, status) {
    const result = await updateAdminContactMessage(token, item.id, { status });
    if (!result.ok || result.body.success !== true) {
      onError(getApiErrorMessage(result, "Could not update inquiry."), result.requestId);
      return;
    }
    onNotice(`Inquiry ${item.referenceCode} marked ${humanizeStatus(status)}.`);
    await loadQueues();
  }

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "reviews", label: `Reviews (${reviews.length})` },
          { id: "complaints", label: `Complaints (${complaints.length})` },
          { id: "returns", label: `Returns (${returns.length})` },
          { id: "inbox", label: `Inbox (${messages.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={`min-h-[36px] rounded-md border px-3.5 text-xs font-medium ${
              subTab === tab.id
                ? "border-[var(--color-accent)] bg-[var(--color-surface-subtle)] text-[var(--color-accent)]"
                : "border-[var(--color-border)] text-[var(--color-ink-secondary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "reviews" && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--color-ink-muted)]">
            Verified purchase status is assigned solely by the server and cannot be edited here.
          </p>
          <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]">
            {reviews.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">No reviews in queue.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-start">
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {review.reviewerName} · {review.rating}/5 · <span className="font-mono">{review.productSlug}</span> ·{" "}
                      {review.verifiedPurchase ? "Verified purchase" : "Unverified"} ·{" "}
                      <span className="capitalize font-medium text-[var(--color-ink)]">{review.status}</span>
                    </p>
                    {review.title && <p className="text-sm font-semibold text-[var(--color-ink)]">{review.title}</p>}
                    <p className="text-sm text-[var(--color-ink-secondary)]">{review.comment}</p>
                  </div>
                  {canWrite && (
                    <div className="flex shrink-0 gap-2">
                      {REVIEW_STATUS_OPTIONS.map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => handleReviewAction(review, status)}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium capitalize ${
                            review.status === status
                              ? "border-[var(--color-accent)] text-[var(--color-accent)]"
                              : "border-[var(--color-border)] text-[var(--color-ink-secondary)]"
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === "complaints" && (
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <p className="rounded-xl border border-[var(--color-border)] px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
              No complaints in queue.
            </p>
          ) : (
            complaints.map((item) => {
              const fallback = {
                status: item.status,
                customerMessage: item.customerMessage || "",
                internalNotes: item.internalNotes || "",
              };
              const draft = getEdit(item.id, fallback);
              return (
                <div key={item.id} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                      {item.referenceCode} · {humanizeStatus(item.category)}
                    </p>
                    <p className="text-xs text-[var(--color-ink-muted)]">{item.name} · {item.email}</p>
                  </div>
                  <p className="text-sm font-medium text-[var(--color-ink)]">{item.subject}</p>
                  <p className="text-xs text-[var(--color-ink-secondary)]">{item.description}</p>
                  {canWrite && (
                    <div className="grid grid-cols-1 gap-3 pt-2 lg:grid-cols-12">
                      <select
                        value={draft.status}
                        onChange={(e) => setEditField(item.id, fallback, "status", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs lg:col-span-3"
                      >
                        {COMPLAINT_STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{humanizeStatus(s)}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Customer-facing update"
                        value={draft.customerMessage}
                        onChange={(e) => setEditField(item.id, fallback, "customerMessage", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs lg:col-span-4"
                      />
                      <input
                        type="text"
                        placeholder="Staff-only internal note"
                        value={draft.internalNotes}
                        onChange={(e) => setEditField(item.id, fallback, "internalNotes", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs lg:col-span-3"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveComplaint(item)}
                        className="h-9 rounded-md bg-[var(--color-accent)] px-3 text-xs font-medium text-white lg:col-span-2"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === "returns" && (
        <div className="space-y-4">
          {returns.length === 0 ? (
            <p className="rounded-xl border border-[var(--color-border)] px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">
              No return requests in queue.
            </p>
          ) : (
            returns.map((item) => {
              const fallback = {
                status: item.status,
                customerMessage: item.customerMessage || "",
                internalNotes: item.internalNotes || "",
                approvedRefundBdt: item.approvedRefundBdt ?? "",
              };
              const draft = getEdit(item.id, fallback);
              return (
                <div key={item.id} className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs font-semibold text-[var(--color-ink)]">
                      {item.referenceCode} · Order {item.orderNumber}
                    </p>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {humanizeStatus(item.reason)} · {humanizeStatus(item.eligibilityStatus)}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--color-ink-secondary)]">{item.itemDetails}</p>
                  {canWrite && (
                    <div className="grid grid-cols-1 gap-3 pt-2 lg:grid-cols-12">
                      <select
                        value={draft.status}
                        onChange={(e) => setEditField(item.id, fallback, "status", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs lg:col-span-2"
                      >
                        {RETURN_STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{humanizeStatus(s)}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min={0}
                        max={1000000}
                        placeholder="Refund BDT"
                        value={draft.approvedRefundBdt}
                        onChange={(e) => setEditField(item.id, fallback, "approvedRefundBdt", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs tabular-nums lg:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="Customer update"
                        value={draft.customerMessage}
                        onChange={(e) => setEditField(item.id, fallback, "customerMessage", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs lg:col-span-3"
                      />
                      <input
                        type="text"
                        placeholder="Staff-only internal note"
                        value={draft.internalNotes}
                        onChange={(e) => setEditField(item.id, fallback, "internalNotes", e.target.value)}
                        className="h-9 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-xs lg:col-span-3"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveReturn(item)}
                        className="h-9 rounded-md bg-[var(--color-accent)] px-3 text-xs font-medium text-white lg:col-span-2"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === "inbox" && (
        <div className="divide-y divide-[var(--color-border)] rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]">
          {messages.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--color-ink-muted)]">No contact inquiries yet.</p>
          ) : (
            messages.map((item) => (
              <div key={item.id} className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-start">
                <div className="space-y-1">
                  <p className="text-xs text-[var(--color-ink-muted)]">
                    <span className="font-mono">{item.referenceCode}</span> · {item.name} · {item.email}
                  </p>
                  <p className="text-sm font-semibold text-[var(--color-ink)]">{item.subject}</p>
                  <p className="text-sm text-[var(--color-ink-secondary)]">{item.message}</p>
                </div>
                {canWrite ? (
                  <select
                    aria-label={`Status for ${item.referenceCode}`}
                    value={item.status}
                    onChange={(e) => handleSaveContact(item, e.target.value)}
                    className="h-9 shrink-0 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-2.5 text-xs"
                  >
                    {CONTACT_STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{humanizeStatus(s)}</option>
                    ))}
                  </select>
                ) : (
                  <span className="text-xs capitalize">{humanizeStatus(item.status)}</span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
