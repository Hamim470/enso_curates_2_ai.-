import Link from "next/link";

export const metadata = { title: "About Us. — Enso Curates" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <p className="text-xs font-medium text-[var(--color-ink-muted)]">Brand</p>
      <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        About Us.
      </h1>
      <p className="mt-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
        Enso Curates is a responsive e-commerce and family-content platform for discovering
        infant, baby, and children&apos;s products. It combines product shopping with parenting
        resources, product videos, genuine customer reviews, and support workflows for
        complaints and returns/refunds.
      </p>

      <div className="mt-10 space-y-4 border-t border-[var(--color-border)] pt-8">
        <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
          Launch &amp; Quality Principles
        </h2>
        <ul className="space-y-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          <li>· Initial launch market: Bangladesh only, in English and বাংলা, priced in BDT (৳).</li>
          <li>· Expert-reviewed labels appear only with verified reviewer credentials and records.</li>
          <li>· Best Sellers uses qualifying non-demo orders or is presented as curated.</li>
          <li>· Complaints and return requests are kept private behind session or email OTP checks.</li>
          <li>· Cash on Delivery (COD) is available at zero COD cost, with 7-day return review policy.</li>
        </ul>
      </div>

      <div className="mt-10 border-t border-[var(--color-border)] pt-8">
        <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
          Explore Enso Curates
        </h2>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Browse our collections, read family guides, or reach our support team directly.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { href: "/products", label: "Products", desc: "Collections and Shop All" },
            { href: "/parents", label: "Parents", desc: "Family guides and articles" },
            { href: "/videos", label: "Videos", desc: "Product demonstrations" },
            { href: "/reviews", label: "Reviews", desc: "Moderated customer feedback" },
            { href: "/returns", label: "Returns & Refunds", desc: "7-day review policy" },
            { href: "/contact", label: "Contact", desc: "Send our team a message" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-canvas)]"
            >
              <p className="text-sm font-semibold text-[var(--color-ink)]">{item.label}</p>
              <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <Link
          href="/contact"
          className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
