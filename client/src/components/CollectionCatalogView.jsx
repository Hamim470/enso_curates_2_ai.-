"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchBestSellers,
  fetchCollectionProducts,
  fetchNewArrivals,
} from "@/lib/catalog";
import Breadcrumbs from "./Breadcrumbs";
import PaginationBar from "./PaginationBar";
import ProductCard from "./ProductCard";
import { EmptyState, ErrorState, LoadingState } from "./StatePanels";
import { useSitePreferences } from "./SitePreferencesProvider";

/**
 * Connected client view for Slice 2 collection pages, New Arrivals, and Best Sellers.
 * Calls the real Express API and renders loading, empty, error, and curated-ranking states.
 */
export default function CollectionCatalogView({
  mode = "collection", // "collection" | "new-arrivals" | "best-sellers"
  slug,
  title,
  titleBn,
  description,
  breadcrumbs = [],
}) {
  const { lang } = useSitePreferences();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("loading"); // "loading" | "success" | "error"
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 12, total: 0, totalPages: 1 });
  const [notice, setNotice] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);

  const load = useCallback(
    async (targetPage) => {
      setStatus("loading");
      setErrorInfo(null);

      let result;
      if (mode === "new-arrivals") {
        result = await fetchNewArrivals({ page: targetPage, pageSize: 12 });
      } else if (mode === "best-sellers") {
        result = await fetchBestSellers({ page: targetPage, pageSize: 12 });
      } else {
        result = await fetchCollectionProducts(slug, { page: targetPage, pageSize: 12 });
      }

      if (!result.ok || result.body.success !== true) {
        setStatus("error");
        setErrorInfo({
          message:
            result.body.success === false
              ? result.body.error.message
              : "Could not load products right now.",
          requestId: result.requestId,
        });
        return;
      }

      const payload = result.body.data;
      if (mode === "new-arrivals") {
        setItems(Array.isArray(payload) ? payload : []);
        setNotice(null);
      } else if (mode === "best-sellers") {
        setItems(Array.isArray(payload?.items) ? payload.items : []);
        setNotice(
          payload?.notice
            ? { label: payload.label || "Curated Selection", text: payload.notice }
            : null,
        );
      } else {
        setItems(Array.isArray(payload?.items) ? payload.items : []);
        setNotice(null);
      }

      if (result.body.meta?.pagination) {
        setPagination(result.body.meta.pagination);
      }
      setStatus("success");
    },
    [mode, slug],
  );

  useEffect(() => {
    load(page);
  }, [load, page]);

  const heading = lang === "bn" && titleBn ? titleBn : title;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={breadcrumbs} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl [text-wrap:balance]">
            {heading}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {description}
          </p>
        </div>
        {status === "success" && (
          <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums shrink-0">
            {pagination.total} {pagination.total === 1 ? "item" : "items"}
          </p>
        )}
      </header>

      {notice && status === "success" && (
        <div className="mt-6 rounded-lg border border-[var(--color-info-border)] bg-[var(--color-info-bg)] px-4 py-3 text-sm text-[var(--color-ink)]">
          <span className="font-semibold text-[var(--color-info)]">{notice.label}: </span>
          <span>{notice.text}</span>
        </div>
      )}

      <div className="mt-8">
        {status === "loading" ? (
          <LoadingState label={`Loading ${title}...`} />
        ) : status === "error" ? (
          <ErrorState
            title="Unable to load products"
            message={errorInfo?.message}
            requestId={errorInfo?.requestId}
            onRetry={() => load(page)}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No published products in this collection yet"
            description="Products appear here once approved and published by the Enso Curates team."
            actionLabel="Browse all collections"
            actionHref="/products"
          />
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
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </>
        )}
      </div>
    </div>
  );
}
