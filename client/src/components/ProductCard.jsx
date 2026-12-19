"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBdt } from "@/lib/catalog";
import { useSitePreferences } from "./SitePreferencesProvider";

/**
 * Product card following DESIGN.md:
 * - 4:3 image container on neutral #F5F7F6 backdrop with resilient fallback
 * - At most 1 quiet text status label (never pill-badge clusters)
 * - Unboxed metadata kicker, 2-line title clamp, tabular BDT price baseline
 */
export default function ProductCard({ product }) {
  const { lang } = useSitePreferences();
  const [imageFailed, setImageFailed] = useState(false);

  const image = product?.primaryImage;
  const showImage = Boolean(image?.url) && !imageFailed;
  const title = lang === "bn" && product.nameBn ? product.nameBn : product.name;
  const hasCompareAt =
    typeof product.compareAtPriceBdt === "number" &&
    product.compareAtPriceBdt > product.priceBdt;

  const statusText = !product.isAvailable
    ? "Out of stock"
    : product.isOffer
      ? product.offerLabel || "Offer"
      : null;

  return (
    <Link
      href={`/products/${encodeURIComponent(product.slug)}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-card-hover)]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-subtle)]">
        {showImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.alt || title}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[var(--color-ink-muted)]">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-6 w-6">
              <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="M8.5 14.5l2.5-3 2 2.2 1.8-2 2.7 2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="line-clamp-2 text-xs font-medium">{title}</span>
          </div>
        )}

        {statusText && (
          <span className="absolute top-3 left-3 rounded bg-[var(--color-canvas)]/92 px-2 py-0.5 text-[11px] font-medium text-[var(--color-ink)]">
            {statusText}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-[var(--color-ink-muted)]">
          {product.categoryName}
          {product.isDemo ? " · Sample fixture" : ""}
        </p>
        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--color-ink)]">
          {title}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-[15px] font-semibold text-[var(--color-ink)] tabular-nums">
            {formatBdt(product.priceBdt)}
          </span>
          {hasCompareAt && (
            <span className="text-xs text-[var(--color-ink-muted)] line-through tabular-nums">
              {formatBdt(product.compareAtPriceBdt)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
