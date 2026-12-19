"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { VIDEO_CATEGORIES, fetchVideos, formatDuration } from "@/lib/content";
import Breadcrumbs from "./Breadcrumbs";
import PaginationBar from "./PaginationBar";
import { useSitePreferences } from "./SitePreferencesProvider";
import { EmptyState, ErrorState, LoadingState } from "./StatePanels";

const DEFAULT_PAGE_SIZE = 9;

export default function VideoGalleryView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang } = useSitePreferences();

  const current = useMemo(() => {
    const rawPage = Number(searchParams.get("page") || "1");
    const rawFormat = searchParams.get("format") || "";
    return {
      category: searchParams.get("category") || "",
      format: rawFormat === "landscape" || rawFormat === "short" ? rawFormat : "",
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
      if (next.format) params.set("format", next.format);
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
    const result = await fetchVideos({
      category: current.category,
      format: current.format,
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
            : "Could not load videos right now.",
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
            {lang === "bn" ? "ভিডিও" : "Videos"}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {lang === "bn"
              ? "পণ্যের ব্যবহার, রিভিউ, টিউটোরিয়াল এবং অভিভাবক গাইড ভিডিও।"
              : "Product demonstrations, reviews, tutorials, showcases, and short-form vertical YouTube clips. Videos load only when you press play."}
          </p>
        </div>
        {status === "success" && (
          <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
            {pagination.total} {pagination.total === 1 ? "video" : "videos"}
          </p>
        )}
      </header>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by video category"
            value={current.category}
            onChange={(e) => updateUrl({ category: e.target.value, page: 1 })}
            className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
          >
            <option value="">{lang === "bn" ? "সব ক্যাটাগরি" : "All categories"}</option>
            {VIDEO_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {lang === "bn" ? cat.labelBn : cat.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by video format"
            value={current.format}
            onChange={(e) => updateUrl({ format: e.target.value, page: 1 })}
            className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
          >
            <option value="">{lang === "bn" ? "সব ফরম্যাট" : "All formats"}</option>
            <option value="landscape">{lang === "bn" ? "ল্যান্ডস্কেপ (16:9)" : "Landscape (16:9)"}</option>
            <option value="short">{lang === "bn" ? "শর্টস (9:16)" : "Vertical Shorts (9:16)"}</option>
          </select>
        </div>

        <form onSubmit={handleSearch} role="search" className="flex w-full gap-2 lg:max-w-xs">
          <label htmlFor="videos-search" className="sr-only">
            Search videos
          </label>
          <input
            id="videos-search"
            type="search"
            maxLength={80}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder={lang === "bn" ? "ভিডিও খুঁজুন..." : "Search videos..."}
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
          <LoadingState label="Loading videos..." />
        ) : status === "error" ? (
          <ErrorState
            title="Unable to load videos"
            message={errorInfo?.message}
            requestId={errorInfo?.requestId}
            onRetry={load}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No published videos match your selection"
            description="Approved YouTube demonstrations and guides appear here once published."
            actionLabel="Browse Shop All"
            actionHref="/products/shop-all"
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((video) => {
                const title = lang === "bn" && video.titleBn ? video.titleBn : video.title;
                const duration = formatDuration(video.durationSeconds);

                return (
                  <Link
                    key={video.id}
                    href={`/videos/${encodeURIComponent(video.slug)}`}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-card-hover)]"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-[var(--color-surface-subtle)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={video.thumbnailUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#16201f]/75 via-[#16201f]/20 to-transparent" />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[var(--color-accent)] shadow-sm">
                          <svg viewBox="0 0 20 20" fill="currentColor" className="ml-0.5 h-5 w-5">
                            <path d="M6.5 4.8v10.4L15 10 6.5 4.8Z" />
                          </svg>
                        </span>
                      </span>
                      <span className="absolute right-3 bottom-3 rounded bg-[#16201f]/85 px-2 py-0.5 font-mono text-[11px] font-medium text-white tabular-nums">
                        {video.format === "short" ? "Short" : "16:9"}
                        {duration ? ` · ${duration}` : ""}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <p className="text-xs text-[var(--color-ink-muted)]">
                        {video.categoryLabel}
                        {video.isDemo ? " · Sample fixture" : ""}
                      </p>
                      <h2 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--color-ink)]">
                        {title}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                        {video.description}
                      </p>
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
