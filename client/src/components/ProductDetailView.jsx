"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { fetchProductDetail, formatBdt } from "@/lib/catalog";
import {
  MAX_CART_QUANTITY,
  buildContactOrderMessage,
  buildMessengerOrderUrl,
  buildWhatsAppOrderUrl,
} from "@/lib/orders";
import Breadcrumbs from "./Breadcrumbs";
import { useCart } from "./CartProvider";
import ProductCard from "./ProductCard";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, LoadingState } from "./StatePanels";

/**
 * Slice 4 Product Details View:
 * - Gallery with up to 6 images and resilient fallback
 * - Real availability state, quantity stepper, Add to bag, and Contact-to-Order links
 * - Related products + honest placeholders for Slices 7 (Videos) and 8 (Reviews)
 */
export default function ProductDetailView({ slug }) {
  const { lang } = useSitePreferences();
  const { addItem } = useCart();

  const [status, setStatus] = useState("loading"); // "loading" | "success" | "not-found" | "error"
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [errorInfo, setErrorInfo] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [brokenImages, setBrokenImages] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const load = useCallback(async () => {
    setStatus("loading");
    setErrorInfo(null);
    setActiveImageIndex(0);
    setBrokenImages({});
    setQuantity(1);
    setAddedFeedback(false);

    const result = await fetchProductDetail(slug);
    if (!result.ok || result.body.success !== true) {
      if (result.status === 404) {
        setStatus("not-found");
        return;
      }
      setStatus("error");
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not load this product right now.",
        requestId: result.requestId,
      });
      return;
    }

    const payload = result.body.data;
    if (!payload?.product) {
      setStatus("not-found");
      return;
    }

    setProduct(payload.product);
    setRelatedProducts(Array.isArray(payload.relatedProducts) ? payload.relatedProducts : []);
    setStatus("success");
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  if (status === "loading") {
    return <LoadingState label="Loading product details..." />;
  }

  if (status === "not-found") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <p className="font-mono text-xs text-[var(--color-ink-muted)]">404</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[var(--color-ink)]">
          Product not found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          This product may have been archived or is not published yet.
        </p>
        <Link
          href="/products/shop-all"
          className="mt-8 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Browse Shop All
        </Link>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load product"
          message={errorInfo?.message}
          requestId={errorInfo?.requestId}
          onRetry={load}
        />
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images.slice(0, 6) : [];
  const activeImage = images[activeImageIndex] || images[0] || null;
  const activeImageFailed = activeImage ? Boolean(brokenImages[activeImageIndex]) : true;
  const title = lang === "bn" && product.nameBn ? product.nameBn : product.name;
  const hasCompareAt =
    typeof product.compareAtPriceBdt === "number" &&
    product.compareAtPriceBdt > product.priceBdt;

  const maxQty =
    typeof product.stockQuantity === "number" && product.stockQuantity > 0
      ? Math.min(product.stockQuantity, MAX_CART_QUANTITY)
      : MAX_CART_QUANTITY;

  const contactMessage = buildContactOrderMessage({
    items: [{ name: product.name, quantity }],
    totalBdt: product.priceBdt * quantity,
  });
  const whatsappUrl = buildWhatsAppOrderUrl(contactMessage);
  const messengerUrl = buildMessengerOrderUrl();

  function handleAddToBag() {
    if (!product.isAvailable) return;
    addItem(product, quantity);
    setAddedFeedback(true);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { label: lang === "bn" ? "পণ্যসমূহ" : "Products", href: "/products" },
          { label: lang === "bn" ? "সব পণ্য" : "Shop All", href: "/products/shop-all" },
        ]}
      />

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
            {activeImage && !activeImageFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeImage.url}
                alt={activeImage.alt || title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenImages((prev) => ({ ...prev, [activeImageIndex]: true }))
                }
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center text-[var(--color-ink-muted)]">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-8 w-8">
                  <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.3" />
                  <path
                    d="M8.5 14.5l2.5-3 2 2.2 1.8-2 2.7 2.8"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm font-medium">{title}</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-6 gap-2" role="tablist" aria-label="Product images">
              {images.map((img, index) => {
                const selected = index === activeImageIndex;
                return (
                  <button
                    key={img.publicId || `${img.url}-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`View image ${index + 1}`}
                    onClick={() => setActiveImageIndex(index)}
                    className={`aspect-[4/3] overflow-hidden rounded-lg border transition-colors ${
                      selected
                        ? "border-[var(--color-accent)]"
                        : "border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.alt || `${title} thumbnail ${index + 1}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Product Info & Purchase Controls */}
        <div className="flex flex-col lg:col-span-6">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            {product.categoryName}
            {product.isDemo ? " · Sample fixture" : ""}
          </p>

          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl [text-wrap:balance]">
            {title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
              {formatBdt(product.priceBdt)}
            </span>
            {hasCompareAt && (
              <span className="text-base text-[var(--color-ink-muted)] line-through tabular-nums">
                {formatBdt(product.compareAtPriceBdt)}
              </span>
            )}
            {product.isOffer && (
              <span className="text-xs font-medium text-[var(--color-accent)]">
                {product.offerLabel || "Offer"}
              </span>
            )}
          </div>

          <p
            className={`mt-3 text-sm font-medium ${
              product.isAvailable ? "text-[var(--color-success)]" : "text-[var(--color-error)]"
            }`}
          >
            {product.isAvailable
              ? product.stockQuantity && product.stockQuantity <= 5
                ? `In stock · ${product.stockQuantity} left`
                : "In stock"
              : "Out of stock"}
          </p>

          <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            {product.description || product.shortDescription}
          </p>

          {/* Quantity + Add to bag */}
          <div className="mt-8 space-y-4 border-t border-[var(--color-border)] pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-11 items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)]">
                <button
                  type="button"
                  disabled={!product.isAvailable || quantity <= 1}
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-base text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={!product.isAvailable || quantity >= maxQty}
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="inline-flex h-full w-10 items-center justify-center text-base text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!product.isAvailable}
                onClick={handleAddToBag}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {product.isAvailable
                  ? lang === "bn"
                    ? "ব্যাগে যোগ করুন"
                    : "Add to bag"
                  : lang === "bn"
                    ? "স্টক নেই"
                    : "Currently unavailable"}
              </button>
            </div>

            {addedFeedback && (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm"
              >
                <span className="font-medium text-[var(--color-success)]">
                  Added {quantity} to your bag.
                </span>
                <Link
                  href="/cart"
                  className="font-medium text-[var(--color-accent)] underline underline-offset-4"
                >
                  View bag &amp; checkout
                </Link>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
                >
                  Order via WhatsApp
                </a>
              )}
              {messengerUrl && (
                <a
                  href={messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent)]"
                >
                  Order via Messenger
                </a>
              )}
              {!whatsappUrl && !messengerUrl && (
                <Link
                  href="/contact"
                  className="text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
                >
                  Contact us to order directly →
                </Link>
              )}
            </div>
          </div>

          {/* Transparent policy facts */}
          <dl className="mt-8 space-y-2.5 border-t border-[var(--color-border)] pt-6 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-ink-muted)]">Payment</dt>
              <dd className="text-right font-medium text-[var(--color-ink)]">
                Cash on Delivery or Contact to Order
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-ink-muted)]">Returns</dt>
              <dd className="text-right text-[var(--color-ink-secondary)]">
                <Link href="/returns" className="underline-offset-4 hover:underline">
                  7-day return window from delivery
                </Link>
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--color-ink-muted)]">Market</dt>
              <dd className="text-right text-[var(--color-ink-secondary)]">
                Bangladesh · BDT (৳)
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Honest sections for upcoming slices */}
      <section className="mt-14 grid grid-cols-1 gap-6 border-t border-[var(--color-border)] pt-10 md:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
            Customer Reviews
          </h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Read approved feedback or submit a moderated review for this product.
          </p>
          <Link
            href={`/reviews?product=${encodeURIComponent(product.slug)}`}
            className="mt-3 inline-block text-sm font-medium text-[var(--color-accent)] underline underline-offset-4"
          >
            View &amp; write reviews →
          </Link>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
            Product Videos
          </h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Explore product demonstrations, reviews, and vertical Shorts in our video gallery.
          </p>
          <Link
            href="/videos"
            className="mt-3 inline-block text-sm font-medium text-[var(--color-accent)] underline underline-offset-4"
          >
            Browse Videos →
          </Link>
        </div>
      </section>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-[var(--color-border)] pt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
              {lang === "bn" ? "সম্পর্কিত পণ্য" : "Related essentials"}
            </h2>
            <Link
              href="/products/shop-all"
              className="text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
            >
              Shop All
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
