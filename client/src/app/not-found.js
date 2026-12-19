import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs font-medium text-[var(--color-ink-muted)]">404</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
        The page you are looking for may have moved or does not exist yet.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Back to Home
        </Link>
        <Link
          href="/products/shop-all"
          className="inline-flex min-h-[44px] items-center rounded-md border border-[var(--color-border-strong)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
        >
          Shop All
        </Link>
      </div>
    </div>
  );
}
