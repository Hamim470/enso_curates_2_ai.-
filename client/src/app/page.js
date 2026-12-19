import Link from "next/link";

const COLLECTIONS = [
  {
    title: "Infant",
    meta: "Early months essentials",
    href: "/infant",
  },
  {
    title: "Baby",
    meta: "Everyday care & comfort",
    href: "/baby",
  },
  {
    title: "Boys",
    meta: "Clothing & accessories",
    href: "/boys",
  },
  {
    title: "Girls",
    meta: "Clothing & accessories",
    href: "/girls",
  },
  {
    title: "Special Child",
    meta: "Thoughtful adaptive picks",
    href: "/special-child",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero section */}
      <section className="border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--color-ink-muted)]">
              Bangladesh · English &amp; বাংলা · BDT (৳)
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-5xl [text-wrap:balance]">
              Calm, considered essentials for growing families.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)] sm:text-lg">
              Enso Curates brings together infant, baby, and children&apos;s products with
              organized parenting guides, product videos, genuine reviews, and transparent support.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/products/shop-all"
                className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
              >
                Shop All
              </Link>
              <Link
                href="/parents"
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--color-ink)] underline-offset-4 hover:underline"
              >
                Explore Parents Hub
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Collection entry grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">
              Browse by Collection
            </h2>
            <p className="mt-1.5 text-sm text-[var(--color-ink-secondary)]">
              Explore curated infant, baby, and children&apos;s essentials across Bangladesh.
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
          >
            All collections
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COLLECTIONS.map((collection) => (
            <Link
              key={collection.href}
              href={collection.href}
              className="group flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-5 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-canvas)]"
            >
              <div>
                <h3 className="text-base font-semibold text-[var(--color-ink)]">
                  {collection.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                  {collection.meta}
                </p>
              </div>
              <span className="mt-6 text-xs font-medium text-[var(--color-accent)]">
                Explore →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Resources & support strip */}
      <section className="border-t border-[var(--color-border)] bg-[var(--color-surface-subtle)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Parents &amp; Guides
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Parenting tips, newborn care, child development, and buying guides—with
                expert-review labels only when credentials are verified.
              </p>
              <Link
                href="/parents"
                className="mt-4 inline-block text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                Visit Parents Hub
              </Link>
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Genuine Reviews
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Only approved customer reviews appear publicly. Verified purchase labels
                require matching non-demo order records.
              </p>
              <Link
                href="/reviews"
                className="mt-4 inline-block text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                Read Reviews
              </Link>
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Clear Returns &amp; Support
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                7-day return request window from delivery with staff review and private,
                identity-verified status tracking.
              </p>
              <Link
                href="/returns"
                className="mt-4 inline-block text-sm font-medium text-[var(--color-accent)] underline-offset-4 hover:underline"
              >
                Returns &amp; Refunds Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
