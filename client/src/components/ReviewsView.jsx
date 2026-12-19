"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import { fetchReviews, submitReview } from "@/lib/trust";
import Breadcrumbs from "./Breadcrumbs";
import PaginationBar from "./PaginationBar";
import { useSitePreferences } from "./SitePreferencesProvider";
import { EmptyState, ErrorState, LoadingState, SuccessNotice } from "./StatePanels";

const DEFAULT_PAGE_SIZE = 10;

function StarRow({ rating }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-[var(--color-accent)]" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} viewBox="0 0 20 20" fill={star <= rating ? "currentColor" : "none"} aria-hidden="true" className="h-4 w-4">
          <path
            d="m10 2.5 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.7l5-.7L10 2.5Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

export default function ReviewsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang } = useSitePreferences();

  const current = useMemo(() => {
    const rawPage = Number(searchParams.get("page") || "1");
    return {
      productSlug: searchParams.get("product") || "",
      rating: searchParams.get("rating") || "",
      verifiedOnly: searchParams.get("verified") === "true",
      page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    };
  }, [searchParams]);

  const [status, setStatus] = useState("loading");
  const [summary, setSummary] = useState({ averageRating: null, totalReviews: 0, verifiedCount: 0 });
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: DEFAULT_PAGE_SIZE, total: 0, totalPages: 1 });
  const [errorInfo, setErrorInfo] = useState(null);

  const [form, setForm] = useState({
    productSlug: current.productSlug,
    reviewerName: "",
    reviewerEmail: "",
    orderNumber: "",
    rating: 5,
    title: "",
    comment: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  useEffect(() => {
    if (current.productSlug) {
      setForm((prev) => ({ ...prev, productSlug: current.productSlug }));
    }
  }, [current.productSlug]);

  const updateUrl = useCallback(
    (overrides) => {
      const next = { ...current, ...overrides };
      const params = new URLSearchParams();
      if (next.productSlug) params.set("product", next.productSlug);
      if (next.rating) params.set("rating", next.rating);
      if (next.verifiedOnly) params.set("verified", "true");
      if (next.page > 1) params.set("page", String(next.page));
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [current, pathname, router],
  );

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    const result = await fetchReviews({
      productSlug: current.productSlug,
      rating: current.rating,
      verifiedOnly: current.verifiedOnly,
      page: current.page,
      pageSize: DEFAULT_PAGE_SIZE,
    });
    if (!result.ok || result.body.success !== true) {
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load reviews right now.",
        requestId: result.requestId,
      });
      return;
    }
    setSummary(
      result.body.data?.summary || { averageRating: null, totalReviews: 0, verifiedCount: 0 },
    );
    setItems(Array.isArray(result.body.data?.items) ? result.body.data.items : []);
    if (result.body.meta?.pagination) setPagination(result.body.meta.pagination);
    setStatus("success");
  }, [current]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);
    setSubmitSuccess(null);

    const result = await submitReview({
      ...form,
      rating: Number(form.rating),
    });

    setSubmitting(false);

    if (!result.ok || result.body.success !== true) {
      const mapped = result.body.success === false ? mapFieldErrors(result.body) : {};
      setFieldErrors(mapped);
      setSubmitError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not submit your review right now.",
        requestId: result.requestId,
      });
      return;
    }

    setSubmitSuccess(result.body.data?.message || "Your review was submitted for moderation.");
    setForm((prev) => ({
      ...prev,
      reviewerName: "",
      reviewerEmail: "",
      orderNumber: "",
      rating: 5,
      title: "",
      comment: "",
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "রিভিউ" : "Reviews" }]} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === "bn" ? "রিভিউ" : "Reviews"}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Every published review passes moderation first. Verified purchase badges are derived
            strictly from qualifying non-demo Paid or Delivered orders.
          </p>
        </div>

        {status === "success" && summary.totalReviews > 0 && (
          <div className="shrink-0 text-left sm:text-right">
            <p className="font-display text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
              {summary.averageRating?.toFixed(1)} / 5
            </p>
            <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
              {summary.totalReviews} approved · {summary.verifiedCount} verified
            </p>
          </div>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Review List & Filters */}
        <section aria-label="Approved customer reviews" className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 pb-5">
            <select
              aria-label="Filter reviews by rating"
              value={current.rating}
              onChange={(e) => updateUrl({ rating: e.target.value, page: 1 })}
              className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r} {r === 1 ? "star" : "stars"}
                </option>
              ))}
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={current.verifiedOnly}
                onChange={(e) => updateUrl({ verifiedOnly: e.target.checked, page: 1 })}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>Verified purchases only</span>
            </label>

            {current.productSlug && (
              <button
                type="button"
                onClick={() => updateUrl({ productSlug: "", page: 1 })}
                className="text-xs font-medium text-[var(--color-accent)] underline underline-offset-4"
              >
                Showing {current.productSlug} (Clear)
              </button>
            )}
          </div>

          {status === "loading" ? (
            <LoadingState label="Loading approved reviews..." />
          ) : status === "error" ? (
            <ErrorState
              title="Unable to load reviews"
              message={errorInfo?.message}
              requestId={errorInfo?.requestId}
              onRetry={load}
            />
          ) : items.length === 0 ? (
            <EmptyState
              title="No approved reviews yet"
              description="Once staff approve genuine customer feedback, it will appear here transparently."
              actionLabel="Browse Shop All"
              actionHref="/products/shop-all"
            />
          ) : (
            <>
              <div className="space-y-4">
                {items.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarRow rating={review.rating} />
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {review.verifiedPurchase ? (
                          <span className="font-medium text-[var(--color-success)]">
                            Verified purchase
                          </span>
                        ) : (
                          "Customer review"
                        )}
                      </span>
                    </div>
                    {review.title && (
                      <h2 className="mt-2.5 text-base font-semibold text-[var(--color-ink)]">
                        {review.title}
                      </h2>
                    )}
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                      {review.comment}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-muted)]">
                      <span>{review.reviewerName}</span>
                      <Link
                        href={`/products/${encodeURIComponent(review.productSlug)}`}
                        className="font-medium text-[var(--color-accent)] hover:underline"
                      >
                        {review.productSlug.replace(/-/g, " ")} →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
              <PaginationBar
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(nextPage) => updateUrl({ page: nextPage })}
              />
            </>
          )}
        </section>

        {/* Submit Review Form */}
        <aside className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6"
          >
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Write a review
            </h2>
            <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              All submissions enter a moderation queue before publication. Add an order reference
              to request server-side verified-purchase checking.
            </p>

            {submitSuccess && <SuccessNotice title="Submitted for review" message={submitSuccess} />}
            {submitError && (
              <ErrorState
                title="Could not submit review"
                message={submitError.message}
                requestId={submitError.requestId}
              />
            )}

            <div>
              <label htmlFor="review-product" className="block text-xs font-semibold text-[var(--color-ink)]">
                Product slug *
              </label>
              <input
                id="review-product"
                type="text"
                required
                placeholder="e.g., organic-muslin-swaddle-set"
                value={form.productSlug}
                onChange={(e) => setForm((p) => ({ ...p, productSlug: e.target.value }))}
                {...getFieldAriaProps("productSlug", fieldErrors)}
                className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              />
              {fieldErrors.productSlug && (
                <p id="productSlug-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.productSlug}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="review-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Your name *
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  value={form.reviewerName}
                  onChange={(e) => setForm((p) => ({ ...p, reviewerName: e.target.value }))}
                  {...getFieldAriaProps("reviewerName", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.reviewerName && (
                  <p id="reviewerName-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.reviewerName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="review-rating" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Rating *
                </label>
                <select
                  id="review-rating"
                  value={form.rating}
                  onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} {r === 1 ? "star" : "stars"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="review-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Email (optional, private)
                </label>
                <input
                  id="review-email"
                  type="email"
                  value={form.reviewerEmail}
                  onChange={(e) => setForm((p) => ({ ...p, reviewerEmail: e.target.value }))}
                  {...getFieldAriaProps("reviewerEmail", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.reviewerEmail && (
                  <p id="reviewerEmail-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.reviewerEmail}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="review-order" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Order ref (optional)
                </label>
                <input
                  id="review-order"
                  type="text"
                  placeholder="EC-YYYYMMDD-XXXXXX"
                  value={form.orderNumber}
                  onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))}
                  {...getFieldAriaProps("orderNumber", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs"
                />
                {fieldErrors.orderNumber && (
                  <p id="orderNumber-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.orderNumber}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="review-title" className="block text-xs font-semibold text-[var(--color-ink)]">
                Headline (optional)
              </label>
              <input
                id="review-title"
                type="text"
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-semibold text-[var(--color-ink)]">
                Your experience *
              </label>
              <textarea
                id="review-comment"
                rows={4}
                required
                minLength={10}
                maxLength={1200}
                value={form.comment}
                onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                {...getFieldAriaProps("comment", fieldErrors)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              {fieldErrors.comment && (
                <p id="comment-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.comment}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {submitting ? "Submitting..." : "Submit review"}
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
