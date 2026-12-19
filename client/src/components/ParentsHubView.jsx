"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ARTICLE_CATEGORIES, fetchArticles } from "@/lib/content";
import Breadcrumbs from "./Breadcrumbs";
import PaginationBar from "./PaginationBar";
import { useSitePreferences } from "./SitePreferencesProvider";
import { EmptyState, ErrorState, LoadingState } from "./StatePanels";

const DEFAULT_PAGE_SIZE = 9;

export default function ParentsHubView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang } = useSitePreferences();

  const current = useMemo(() => {
    const rawPage = Number(searchParams.get("page") || "1");
    return {
      category: searchParams.get("category") || "",
      q: searchParams.get("q") || "",
      page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    };
  }, [searchParams]);

  const [searchInput, setSearchInput] = useState(current.q);
  const [status, setStatus] = useState("loading");
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: DEFAULT_PAGE_SIZE, total: 0, totalPages: 1 });
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    setSearchInput(current.q);
  }, [current.q]);

  const updateUrl = useCallback(
    (overrides) => {
      const next = { ...current, ...overrides };
      const params = new URLSearchParams();
      if (next.category) params.set("category", next.category);
      if (next.q.trim()) params.set("q", next.q.trim());
      if (next.page > 1) params.set("page", String(next.page));
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [current, pathname, router],
  );

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    const result = await fetchArticles({
      category: current.category,
      q: current.q,
      page: current.page,
      pageSize: DEFAULT_PAGE_SIZE,
    });
    if (!result.ok || result.body.success !== true) {
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load articles right now.",
        requestId: result.requestId,
      });
      return;
    }
    setItems(Array.isArray(result.body.data) ? result.body.data : []);
    if (result.body.meta?.pagination) setPagination(result.body.meta.pagination);
    setStatus("success");
  }, [current]);

  useEffect(() => {
    load();
  }, [load]);

  function handleSearch(event) {
    event.preventDefault();
    updateUrl({ q: searchInput.trim(), page: 1 });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[]} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === "bn" ? "অভিভাবক কর্নার" : "Parents"}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {lang === "bn"
              ? "নবজাতক ও শিশুর যত্ন, বিকাশ, শেখার কার্যক্রম এবং কেনার গাইড।"
              : "Calm, practical reading on newborn care, child development, learning activities, and buying guides."}
          </p>
        </div>
        {status === "success" && (
          <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
            {pagination.total} {pagination.total === 1 ? "article" : "articles"}
          </p>
        )}
      </header>

      {/* Filter & search controls */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[var(--color-border)] pb-3 lg:border-b-0 lg:pb-0">
          <button
            type="button"
            onClick={() => updateUrl({ category: "", page: 1 })}
            className={`text-sm transition-colors ${
              !current.category
                ? "font-semibold text-[var(--color-accent)] underline decoration-2 underline-offset-8"
                : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
            }`}
          >
            {lang === "bn" ? "সব বিষয়" : "All topics"}
          </button>
          {ARTICLE_CATEGORIES.map((cat) => {
            const active = current.category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => updateUrl({ category: cat.slug, page: 1 })}
                className={`text-sm transition-colors ${
                  active
                    ? "font-semibold text-[var(--color-accent)] underline decoration-2 underline-offset-8"
                    : "text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]"
                }`}
              >
                {lang === "bn" ? cat.labelBn : cat.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSearch} role="search" className="flex w-full gap-2 lg:max-w-xs">
          <label htmlFor="parents-search" className="sr-only">
            Search articles
          </label>
          <input
            id="parents-search"
            type="search"
            maxLength={80}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={lang === "bn" ? "গাইড খুঁজুন..." : "Search guides..."}
            className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
          />
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center rounded-md bg-[var(--color-accent)] px-4 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
          >
            {lang === "bn" ? "খুঁজুন" : "Search"}
          </button>
        </form>
      </div>

      <div className="mt-8">
        {status === "loading" ? (
          <LoadingState label="Loading parenting guides..." />
        ) : status === "error" ? (
          <ErrorState
            title="Unable to load articles"
            message={errorInfo?.message}
            requestId={errorInfo?.requestId}
            onRetry={load}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No published articles match your selection"
            description="Approved parenting guides appear here once published by the Enso Curates editorial team."
            actionLabel="Browse Shop All"
            actionHref="/products/shop-all"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((article) => {
                const title = lang === "bn" && article.titleBn ? article.titleBn : article.title;
                return (
                  <Link
                    key={article.id}
                    href={`/parents/${encodeURIComponent(article.slug)}`}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-card-hover)]"
                  >
                    {article.coverImageUrl && (
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-subtle)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={article.coverImageUrl}
                          alt={article.coverImageAlt || title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                        {article.categoryLabel} · {article.readingTimeMinutes} min read
                        {article.isDemo ? " · Sample fixture" : ""}
                      </p>
                      <h2 className="mt-2 font-display text-xl font-semibold leading-snug text-[var(--color-ink)]">
                        {title}
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                        {article.excerpt}
                      </p>
                      <div className="mt-auto pt-4 text-xs">
                        {article.isExpertReviewed && article.reviewer ? (
                          <span className="font-medium text-[var(--color-success)]">
                            Expert-reviewed · {article.reviewer.name}
                          </span>
                        ) : (
                          <span className="font-medium text-[var(--color-accent)]">
                            Read guide →
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <PaginationBar
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => updateUrl({ page: nextPage })}
            />
          </>
        )}
      </div>
    </div>
  );
}
