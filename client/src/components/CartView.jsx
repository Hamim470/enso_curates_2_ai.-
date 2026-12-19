"use client";

import Link from "next/link";
import { formatBdt } from "@/lib/catalog";
import Breadcrumbs from "./Breadcrumbs";
import { useCart } from "./CartProvider";
import { useSitePreferences } from "./SitePreferencesProvider";
import { LoadingState } from "./StatePanels";

export default function CartView() {
  const { lang } = useSitePreferences();
  const { items, hydrated, itemCount, subtotalBdt, updateQuantity, removeItem, clearCart } = useCart();

  if (!hydrated) {
    return <LoadingState label="Loading your bag..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "পণ্যসমূহ" : "Products", href: "/products" }]} />

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === "bn" ? "আপনার ব্যাগ" : "Your Bag"}
          </h1>
          <p className="mt-2 text-base text-[var(--color-ink-secondary)]">
            Review items and quantities before confirming Cash on Delivery or Contact to Order.
          </p>
        </div>
        <p className="text-xs font-medium text-[var(--color-ink-muted)] tabular-nums">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="mx-auto mt-10 flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-7 w-7 text-[var(--color-ink-muted)]">
            <path d="M5 8h14l-1.2 11a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" stroke="currentColor" strokeWidth="1.4" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--color-ink)]">
            {lang === "bn" ? "আপনার ব্যাগ খালি" : "Your bag is empty"}
          </h2>
          <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
            Explore our published infant, baby, and children’s essentials to add items to your bag.
          </p>
          <Link
            href="/products/shop-all"
            className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
          >
            {lang === "bn" ? "সব পণ্য দেখুন" : "Browse Shop All"}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section aria-label="Bag items" className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const title = lang === "bn" && item.nameBn ? item.nameBn : item.name;
              const lineTotal = item.priceBdt * item.quantity;

              return (
                <article
                  key={item.slug}
                  className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/products/${encodeURIComponent(item.slug)}`}
                    className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-lg bg-[var(--color-surface-subtle)] sm:w-28"
                  >
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.imageAlt || title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[var(--color-ink-muted)]">
                        No image
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col gap-1">
                    <Link
                      href={`/products/${encodeURIComponent(item.slug)}`}
                      className="text-base font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                    >
                      {title}
                    </Link>
                    <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
                      {formatBdt(item.priceBdt)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex h-10 items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)]">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease quantity for ${title}`}
                        onClick={() => updateQuantity(item.slug, item.quantity - 1)}
                        className="inline-flex h-full w-9 items-center justify-center text-sm hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.maxQty}
                        aria-label={`Increase quantity for ${title}`}
                        onClick={() => updateQuantity(item.slug, item.quantity + 1)}
                        className="inline-flex h-full w-9 items-center justify-center text-sm hover:bg-[var(--color-surface-subtle)] disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>

                    <p className="min-w-[80px] text-right text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                      {formatBdt(lineTotal)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeItem(item.slug)}
                      aria-label={`Remove ${title}`}
                      className="text-xs font-medium text-[var(--color-ink-muted)] underline-offset-4 hover:text-[var(--color-error)] hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              );
            })}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-medium text-[var(--color-ink-muted)] underline-offset-4 hover:text-[var(--color-error)] hover:underline"
              >
                Clear bag
              </button>
            </div>
          </section>

          <aside className="lg:col-span-4">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Order Summary
              </h2>
              <dl className="mt-5 space-y-3 border-b border-[var(--color-border)] pb-5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-secondary)]">Subtotal</dt>
                  <dd className="font-semibold text-[var(--color-ink)] tabular-nums">
                    {formatBdt(subtotalBdt)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[var(--color-ink-secondary)]">Delivery fee</dt>
                  <dd className="text-[var(--color-ink-muted)]">Calculated at checkout</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Final prices and availability are re-verified on our server when you submit your order.
              </p>

              <Link
                href="/checkout"
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
              >
                {lang === "bn" ? "চেকআউটে যান" : "Proceed to checkout"}
              </Link>

              <Link
                href="/products/shop-all"
                className="mt-3 inline-flex w-full items-center justify-center text-sm font-medium text-[var(--color-ink-secondary)] underline-offset-4 hover:text-[var(--color-ink)] hover:underline"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
