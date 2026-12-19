"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchCollections } from "@/lib/catalog";
import Breadcrumbs from "./Breadcrumbs";
import { EmptyState, ErrorState, LoadingState } from "./StatePanels";
import { useSitePreferences } from "./SitePreferencesProvider";

const COLLECTION_ROUTE_MAP = {
  offers: "/offers",
  trending: "/trending",
  infant: "/infant",
  baby: "/baby",
  boys: "/boys",
  girls: "/girls",
  "special-child": "/special-child",
  "bags-and-accessories": "/products/bags-and-accessories",
  lifestyle: "/products/lifestyle",
};

const QUICK_ENTRIES = [
  { href: "/products/shop-all", title: "Shop All", description: "Full searchable catalog." },
  { href: "/products/new-arrivals", title: "New Arrivals", description: "Sorted by publication date." },
  { href: "/products/best-sellers", title: "Best Sellers", description: "Curated until qualifying sales exist." },
];

export default function ProductsLandingView() {
  const { lang } = useSitePreferences();
  const [status, setStatus] = useState("loading");
  const [collections, setCollections] = useState([]);
  const [errorInfo, setErrorInfo] = useState(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    const result = await fetchCollections();
    if (!result.ok || result.body.success !== true) {
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load collections.",
        requestId: result.requestId,
      });
      return;
    }
    setCollections(Array.isArray(result.body.data) ? result.body.data : []);
    setStatus("success");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: "Products" }]} />

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          Products
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          Browse by collection or jump directly into Shop All, New Arrivals, and curated Best Sellers.
        </p>
      </header>

      {/* Quick entry cards */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {QUICK_ENTRIES.map((entry) => (
          <Link
            key={entry.href}
            href={entry.href}
            className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-canvas)]"
          >
            <div>
              <h2 className="text-base font-semibold text-[var(--color-ink)]">{entry.title}</h2>
              <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{entry.description}</p>
            </div>
            <span className="mt-5 text-xs font-medium text-[var(--color-accent)]">Explore →</span>
          </Link>
        ))}
      </div>

      {/* Live API collections */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
          Collections
        </h2>
        <div className="mt-6">
          {status === "loading" ? (
            <LoadingState label="Loading collections..." />
          ) : status === "error" ? (
            <ErrorState
              title="Unable to load collections"
              message={errorInfo?.message}
              requestId={errorInfo?.requestId}
              onRetry={load}
            />
          ) : collections.length === 0 ? (
            <EmptyState
              title="No published collections yet"
              description="Collections appear here once published from the catalog database."
              actionLabel="Back to Home"
              actionHref="/"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((col) => {
                const href = COLLECTION_ROUTE_MAP[col.slug] || `/products/${col.slug}`;
                const title = lang === "bn" && col.titleBn ? col.titleBn : col.title;
                return (
                  <Link
                    key={col.slug}
                    href={href}
                    className="flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6 transition-colors hover:border-[var(--color-accent)]"
                  >
                    <div>
                      <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                        {typeof col.productCount === "number"
                          ? `${col.productCount} ${col.productCount === 1 ? "item" : "items"}`
                          : "Collection"}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-[var(--color-ink)]">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                        {col.description}
                      </p>
                    </div>
                    <span className="mt-6 text-xs font-medium text-[var(--color-accent)]">
                      View collection →
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
