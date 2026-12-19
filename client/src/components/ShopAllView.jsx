"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  COLLECTION_FILTER_OPTIONS,
  SORT_OPTIONS,
  fetchCategories,
  fetchShopAllProducts,
} from "@/lib/catalog";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import Breadcrumbs from "./Breadcrumbs";
import PaginationBar from "./PaginationBar";
import ProductCard from "./ProductCard";
import { ErrorState, LoadingState } from "./StatePanels";
import { useSitePreferences } from "./SitePreferencesProvider";

const DEFAULT_PAGE_SIZE = 12;
const ALLOWED_SORTS = new Set(SORT_OPTIONS.map((item) => item.value));

/**
 * Builds a clean URLSearchParams instance containing only active non-default Shop All filters.
 */
function buildShopQueryString(state) {
  const params = new URLSearchParams();
  if (state.q.trim()) params.set("q", state.q.trim());
  if (state.category) params.set("category", state.category);
  if (state.collection) params.set("collection", state.collection);
  if (state.minPrice !== "") params.set("minPrice", String(state.minPrice));
  if (state.maxPrice !== "") params.set("maxPrice", String(state.maxPrice));
  if (state.onOffer) params.set("onOffer", "true");
  if (state.sort && state.sort !== "newest") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

/**
 * Slice 3 Shop All catalog view with URL-synced search, filters, sorting, and pagination.
 */
export default function ShopAllView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang } = useSitePreferences();

  const currentQuery = useMemo(() => {
    const rawPage = Number(searchParams.get("page") || "1");
    const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
    const rawSort = searchParams.get("sort") || "newest";
    const sort = ALLOWED_SORTS.has(rawSort) ? rawSort : "newest";

    return {
      q: searchParams.get("q") || "",
      category: searchParams.get("category") || "",
      collection: searchParams.get("collection") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      onOffer: searchParams.get("onOffer") === "true" || searchParams.get("onOffer") === "1",
      sort,
      page,
    };
  }, [searchParams]);

  const [searchInput, setSearchInput] = useState(currentQuery.q);
  const [minInput, setMinInput] = useState(currentQuery.minPrice);
  const [maxInput, setMaxInput] = useState(currentQuery.maxPrice);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [errorInfo, setErrorInfo] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setSearchInput(currentQuery.q);
    setMinInput(currentQuery.minPrice);
    setMaxInput(currentQuery.maxPrice);
  }, [currentQuery.q, currentQuery.minPrice, currentQuery.maxPrice]);

  useEffect(() => {
    let active = true;
    fetchCategories().then((result) => {
      if (!active) return;
      if (result.ok && result.body.success === true && Array.isArray(result.body.data)) {
        setCategories(result.body.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updateUrl = useCallback(
    (overrides) => {
      const next = {
        ...currentQuery,
        ...overrides,
      };
      const qs = buildShopQueryString(next);
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [currentQuery, pathname, router],
  );

  const loadProducts = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    setFieldErrors({});

    const result = await fetchShopAllProducts({
      q: currentQuery.q,
      category: currentQuery.category,
      collection: currentQuery.collection,
      minPrice: currentQuery.minPrice,
      maxPrice: currentQuery.maxPrice,
      onOffer: currentQuery.onOffer,
      sort: currentQuery.sort,
      page: currentQuery.page,
      pageSize: DEFAULT_PAGE_SIZE,
    });

    if (!result.ok || result.body.success !== true) {
      const mapped = result.body.success === false ? mapFieldErrors(result.body) : {};
      setFieldErrors(mapped);
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load products right now.",
        requestId: result.requestId,
        status: result.status,
      });
      return;
    }

    setItems(Array.isArray(result.body.data) ? result.body.data : []);
    if (result.body.meta?.pagination) {
      setPagination(result.body.meta.pagination);
    }
    setStatus("success");
  }, [currentQuery]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    updateUrl({ q: searchInput.trim(), page: 1 });
  }

  function handlePriceSubmit(event) {
    event.preventDefault();
    updateUrl({
      minPrice: minInput.trim(),
      maxPrice: maxInput.trim(),
      page: 1,
    });
  }

  function clearAllFilters() {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setFieldErrors({});
    router.push(pathname, { scroll: false });
  }

  const hasActiveFilters = Boolean(
    currentQuery.q ||
      currentQuery.category ||
      currentQuery.collection ||
      currentQuery.minPrice !== "" ||
      currentQuery.maxPrice !== "" ||
      currentQuery.onOffer ||
      currentQuery.sort !== "newest",
  );

  const activeFilterChips = [];
  if (currentQuery.q) {
    activeFilterChips.push({
      key: "q",
      label: `Search: "${currentQuery.q}"`,
      onRemove: () => {
        setSearchInput("");
        updateUrl({ q: "", page: 1 });
      },
    });
  }
  if (currentQuery.category) {
    const match = categories.find((c) => c.slug === currentQuery.category);
    activeFilterChips.push({
      key: "category",
      label: `Category: ${match ? (lang === "bn" && match.nameBn ? match.nameBn : match.name) : currentQuery.category}`,
      onRemove: () => updateUrl({ category: "", page: 1 }),
    });
  }
  if (currentQuery.collection) {
    const match = COLLECTION_FILTER_OPTIONS.find((c) => c.slug === currentQuery.collection);
    activeFilterChips.push({
      key: "collection",
      label: `Collection: ${match ? (lang === "bn" ? match.labelBn : match.label) : currentQuery.collection}`,
      onRemove: () => updateUrl({ collection: "", page: 1 }),
    });
  }
  if (currentQuery.minPrice !== "") {
    activeFilterChips.push({
      key: "minPrice",
      label: `Min: ৳${currentQuery.minPrice}`,
      onRemove: () => {
        setMinInput("");
        updateUrl({ minPrice: "", page: 1 });
      },
    });
  }
  if (currentQuery.maxPrice !== "") {
    activeFilterChips.push({
      key: "maxPrice",
      label: `Max: ৳${currentQuery.maxPrice}`,
      onRemove: () => {
        setMaxInput("");
        updateUrl({ maxPrice: "", page: 1 });
      },
    });
  }
  if (currentQuery.onOffer) {
    activeFilterChips.push({
      key: "onOffer",
      label: lang === "bn" ? "শুধু অফার" : "Offers only",
      onRemove: () => updateUrl({ onOffer: false, page: 1 }),
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "পণ্যসমূহ" : "Products", href: "/products" }]} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl [text-wrap:balance]">
            {lang === "bn" ? "সব পণ্য" : "Shop All"}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {lang === "bn"
              ? "প্রকাশিত সব পণ্য খুঁজুন, ফিল্টার করুন এবং সাজিয়ে দেখুন।"
              : "Search, filter, and sort across all published Enso Curates essentials."}
          </p>
        </div>

        {status === "success" && (
          <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
            {pagination.total} {pagination.total === 1 ? "result" : "results"}
          </p>
        )}
      </header>

      {/* Search + Sort bar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <form onSubmit={handleSearchSubmit} role="search" className="flex w-full gap-2 lg:max-w-md">
          <div className="relative flex-1">
            <label htmlFor="shop-search" className="sr-only">
              {lang === "bn" ? "পণ্য খুঁজুন" : "Search products"}
            </label>
            <svg
              viewBox="0 0 20 20"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
            >
              <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
              <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              id="shop-search"
              name="q"
              type="search"
              maxLength={80}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={lang === "bn" ? "নাম বা বিবরণ দিয়ে খুঁজুন..." : "Search by name or description..."}
              {...getFieldAriaProps("q", fieldErrors)}
              className="h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] pr-3 pl-9 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center rounded-md bg-[var(--color-accent)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
          >
            {lang === "bn" ? "খুঁজুন" : "Search"}
          </button>
        </form>

        <div className="flex flex-wrap items-end gap-3">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            aria-controls="shop-filters-panel"
            onClick={() => setMobileFiltersOpen((open) => !open)}
            className="inline-flex h-11 items-center gap-2 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)] lg:hidden"
          >
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
              <path
                d="M3 5h14M6 10h8M8.5 15h3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            {lang === "bn" ? "ফিল্টার" : "Filters"}
            {activeFilterChips.length > 0 && (
              <span className="font-mono text-xs text-[var(--color-accent)] tabular-nums">
                ({activeFilterChips.length})
              </span>
            )}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="shop-sort" className="text-xs font-medium text-[var(--color-ink-secondary)] whitespace-nowrap">
              {lang === "bn" ? "সাজান" : "Sort"}
            </label>
            <select
              id="shop-sort"
              value={currentQuery.sort}
              onChange={(event) => updateUrl({ sort: event.target.value, page: 1 })}
              {...getFieldAriaProps("sort", fieldErrors)}
              className="h-11 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 pr-8 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {lang === "bn" ? option.labelBn : option.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex h-11 items-center px-2 text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              {lang === "bn" ? "সব ফিল্টার মুছুন" : "Clear filters"}
            </button>
          )}
        </div>
      </div>

      {/* Inline validation feedback for query errors (422) */}
      {(fieldErrors.q || fieldErrors.sort) && (
        <div role="alert" className="mt-3 space-y-1 text-xs text-[var(--color-error)]">
          {fieldErrors.q && <p id="q-error">{fieldErrors.q}</p>}
          {fieldErrors.sort && <p id="sort-error">{fieldErrors.sort}</p>}
        </div>
      )}

      {/* Active filter summary */}
      {activeFilterChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-ink-secondary)]">
          <span className="font-medium text-[var(--color-ink-muted)]">Active:</span>
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 font-medium text-[var(--color-ink)] underline-offset-4 hover:text-[var(--color-accent)] hover:underline"
            >
              <span>{chip.label}</span>
              <span aria-hidden="true" className="text-[var(--color-ink-muted)]">×</span>
              <span className="sr-only">Remove filter {chip.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main layout: sidebar filters + product grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside
          id="shop-filters-panel"
          aria-label="Catalog filters"
          className={`${mobileFiltersOpen ? "block" : "hidden"} lg:col-span-3 lg:block`}
        >
          <div className="space-y-6 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5">
            <div>
              <label
                htmlFor="filter-collection"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                {lang === "bn" ? "কালেকশন" : "Collection"}
              </label>
              <select
                id="filter-collection"
                value={currentQuery.collection}
                onChange={(event) => updateUrl({ collection: event.target.value, page: 1 })}
                {...getFieldAriaProps("collection", fieldErrors)}
                className="mt-2 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
              >
                <option value="">{lang === "bn" ? "সব কালেকশন" : "All collections"}</option>
                {COLLECTION_FILTER_OPTIONS.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {lang === "bn" ? item.labelBn : item.label}
                  </option>
                ))}
              </select>
              {fieldErrors.collection && (
                <p id="collection-error" className="mt-1.5 text-xs text-[var(--color-error)]">
                  {fieldErrors.collection}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                {lang === "bn" ? "ক্যাটাগরি" : "Category"}
              </label>
              <select
                id="filter-category"
                value={currentQuery.category}
                onChange={(event) => updateUrl({ category: event.target.value, page: 1 })}
                {...getFieldAriaProps("category", fieldErrors)}
                className="mt-2 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
              >
                <option value="">{lang === "bn" ? "সব ক্যাটাগরি" : "All categories"}</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {lang === "bn" && category.nameBn ? category.nameBn : category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p id="category-error" className="mt-1.5 text-xs text-[var(--color-error)]">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <form onSubmit={handlePriceSubmit} className="space-y-3 border-t border-[var(--color-border)] pt-5">
              <p className="text-xs font-semibold text-[var(--color-ink)]">
                {lang === "bn" ? "দামের সীমা (৳)" : "Price range (BDT ৳)"}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="filter-min-price" className="sr-only">
                    Minimum price in BDT
                  </label>
                  <input
                    id="filter-min-price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={minInput}
                    onChange={(event) => setMinInput(event.target.value)}
                    placeholder="Min"
                    {...getFieldAriaProps("minPrice", fieldErrors)}
                    className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] tabular-nums placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                  />
                </div>
                <div>
                  <label htmlFor="filter-max-price" className="sr-only">
                    Maximum price in BDT
                  </label>
                  <input
                    id="filter-max-price"
                    type="number"
                    min="0"
                    step="1"
                    inputMode="numeric"
                    value={maxInput}
                    onChange={(event) => setMaxInput(event.target.value)}
                    placeholder="Max"
                    {...getFieldAriaProps("maxPrice", fieldErrors)}
                    className="h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] tabular-nums placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                  />
                </div>
              </div>
              {(fieldErrors.minPrice || fieldErrors.maxPrice) && (
                <div className="space-y-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.minPrice && <p id="minPrice-error">{fieldErrors.minPrice}</p>}
                  {fieldErrors.maxPrice && <p id="maxPrice-error">{fieldErrors.maxPrice}</p>}
                </div>
              )}
              <button
                type="submit"
                className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)] hover:text-[var(--color-accent)]"
              >
                {lang === "bn" ? "দাম প্রয়োগ করুন" : "Apply price"}
              </button>
            </form>

            <div className="border-t border-[var(--color-border)] pt-5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--color-ink)]">
                <input
                  type="checkbox"
                  checked={currentQuery.onOffer}
                  onChange={(event) => updateUrl({ onOffer: event.target.checked, page: 1 })}
                  className="h-4 w-4 rounded border-[var(--color-border-strong)] accent-[var(--color-accent)]"
                />
                <span>{lang === "bn" ? "শুধু অফার/ছাড় দেখান" : "Offers & discounts only"}</span>
              </label>
            </div>
          </div>
        </aside>

        <section aria-label="Product results" className="lg:col-span-9">
          {status === "loading" ? (
            <LoadingState label="Loading Shop All products..." />
          ) : status === "error" ? (
            <ErrorState
              title="Unable to load products"
              message={errorInfo?.message}
              requestId={errorInfo?.requestId}
              onRetry={loadProducts}
            />
          ) : items.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-7 w-7 text-[var(--color-ink-muted)]"
              >
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.4" />
                <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
              <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--color-ink)]">
                {lang === "bn" ? "কোনো পণ্য পাওয়া যায়নি" : "No matching products found"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                {hasActiveFilters
                  ? "Try broadening your search, adjusting the price range, or clearing active filters."
                  : "Products will appear here once published by the Enso Curates team."}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
                >
                  {lang === "bn" ? "সব ফিল্টার মুছুন" : "Clear filters"}
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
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
      </div>
    </div>
  );
}
