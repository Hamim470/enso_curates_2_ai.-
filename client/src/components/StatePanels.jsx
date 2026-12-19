import Link from "next/link";

export function LoadingState({ label = "Loading content..." }) {
  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="sr-only">{label}</p>
      <div className="h-8 w-48 rounded-md bg-[var(--color-surface-muted)]" />
      <div className="mt-3 h-4 w-80 max-w-full rounded-md bg-[var(--color-surface-muted)]" />
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)]"
          >
            <div className="aspect-[4/3] bg-[var(--color-surface-muted)]" />
            <div className="space-y-2.5 p-4">
              <div className="h-3 w-24 rounded bg-[var(--color-surface-muted)]" />
              <div className="h-5 w-3/4 rounded bg-[var(--color-surface-muted)]" />
              <div className="h-4 w-20 rounded bg-[var(--color-surface-muted)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Check back soon or explore another collection.",
  actionLabel = "Browse Shop All",
  actionHref = "/products/shop-all",
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-7 w-7 text-[var(--color-ink-muted)]">
        <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M9.5 12h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--color-ink)]">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">{description}</p>
      {actionHref && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function UnavailableState({
  title = "This page is scheduled for an upcoming slice",
  description = "This destination is wired into the storefront navigation and will connect to live backend data in its scheduled delivery slice.",
  sliceLabel,
  actionLabel = "Return home",
  actionHref = "/",
}) {
  return (
    <div className="mx-auto max-w-2xl rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-8">
      {sliceLabel && (
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">{sliceLabel}</p>
      )}
      <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--color-ink)]">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">{description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={actionHref}
          className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          {actionLabel}
        </Link>
        <Link
          href="/products"
          className="inline-flex min-h-[42px] items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-subtle)]"
        >
          View Products
        </Link>
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "We could not load this content right now. Please try again.",
  requestId,
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-xl border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-6 sm:p-8"
    >
      <h2 className="font-display text-xl font-semibold text-[var(--color-error)]">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink)]">{message}</p>
      {requestId && (
        <p className="mt-3 font-mono text-xs text-[var(--color-ink-secondary)]">
          Request ID: {requestId}
        </p>
      )}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function SuccessNotice({ title, message }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
    >
      {title && <p className="font-semibold">{title}</p>}
      <p className={title ? "mt-0.5 text-[var(--color-ink)]" : "text-[var(--color-ink)]"}>
        {message}
      </p>
    </div>
  );
}
