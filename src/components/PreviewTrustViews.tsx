import { useMemo, useState, type FormEvent } from 'react';
import { PREVIEW_PRODUCTS } from '../data/previewCatalog';

type Lang = 'en' | 'bn';

interface SampleReview {
  id: string;
  productSlug: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: false;
  publishedAt: string;
}

// Clearly labeled sample fixtures only; verifiedPurchase is always false in preview
// because verified badges must be derived server-side from non-demo Paid/Delivered orders.
const SAMPLE_REVIEWS: SampleReview[] = [
  {
    id: 'rev_sample_1',
    productSlug: 'organic-muslin-swaddle-set',
    reviewerName: 'Sample Parent A',
    rating: 5,
    title: 'Breathable weave for warm evenings',
    comment: 'Light cotton muslin holds up well after gentle washes and stays soft against newborn skin.',
    verifiedPurchase: false,
    publishedAt: '2026-12-10T00:00:00.000Z',
  },
  {
    id: 'rev_sample_2',
    productSlug: 'beechwood-rattle-knit-bunny',
    reviewerName: 'Sample Parent B',
    rating: 4,
    title: 'Simple, smooth finish',
    comment: 'The wooden ring has no sharp edges and the knit bunny is a calm size for little hands to hold.',
    verifiedPurchase: false,
    publishedAt: '2026-12-08T00:00:00.000Z',
  },
  {
    id: 'rev_sample_3',
    productSlug: 'tactile-sensory-play-kit',
    reviewerName: 'Sample Caregiver C',
    rating: 5,
    title: 'Calm colors and varied textures',
    comment: 'Thoughtful contrast between fabric textures and smooth silicone arches without loud colors.',
    verifiedPurchase: false,
    publishedAt: '2026-12-05T00:00:00.000Z',
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const ORDER_REF_PATTERN = /^EC-\d{8}-[A-F0-9]{6}$/;

function StarRow({ rating }: { rating: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 text-[var(--color-accent)]"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 20 20"
          fill={star <= rating ? 'currentColor' : 'none'}
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path
            d="m10 2.5 2.2 4.5 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 7.7l5-.7L10 2.5Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

export function PreviewReviewsView({
  lang,
  onNavigate,
}: {
  lang: Lang;
  onNavigate: (href: string) => void;
}) {
  const [ratingFilter, setRatingFilter] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [productFilter, setProductFilter] = useState('');

  const [form, setForm] = useState({
    productSlug: PREVIEW_PRODUCTS[0]?.slug || 'organic-muslin-swaddle-set',
    reviewerName: '',
    reviewerEmail: '',
    orderNumber: '',
    rating: 5,
    title: '',
    comment: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedMessage, setSubmittedMessage] = useState('');

  const filtered = useMemo(() => {
    return SAMPLE_REVIEWS.filter((review) => {
      if (productFilter && review.productSlug !== productFilter) return false;
      if (ratingFilter && review.rating !== Number(ratingFilter)) return false;
      if (verifiedOnly && !review.verifiedPurchase) return false;
      return true;
    });
  }, [productFilter, ratingFilter, verifiedOnly]);

  const average = useMemo(() => {
    if (SAMPLE_REVIEWS.length === 0) return null;
    const total = SAMPLE_REVIEWS.reduce((sum, r) => sum + r.rating, 0);
    return total / SAMPLE_REVIEWS.length;
  }, []);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const name = form.reviewerName.trim();
    const email = form.reviewerEmail.trim();
    const orderNumber = form.orderNumber.trim().toUpperCase();
    const comment = form.comment.trim();

    if (!form.productSlug) nextErrors.productSlug = 'Select the product you are reviewing.';
    if (name.length < 2 || name.length > 80) nextErrors.reviewerName = 'Enter your name (2–80 characters).';
    if (email && !EMAIL_PATTERN.test(email)) nextErrors.reviewerEmail = 'Enter a valid email address or leave it blank.';
    if (orderNumber && !ORDER_REF_PATTERN.test(orderNumber)) {
      nextErrors.orderNumber = 'Order reference should look like EC-YYYYMMDD-XXXXXX.';
    }
    if (comment.length < 10 || comment.length > 1200) {
      nextErrors.comment = 'Share at least 10 characters (up to 1,200 characters).';
    }

    setErrors(nextErrors);
    setSubmittedMessage('');

    if (Object.keys(nextErrors).length > 0) return;

    setSubmittedMessage(
      orderNumber
        ? 'Preview accepted: in the live app this review enters moderation and checks your order reference server-side before displaying a Verified Purchase badge.'
        : 'Preview accepted: in the live app this review enters the staff moderation queue before appearing publicly.',
    );
    setForm((prev) => ({
      ...prev,
      reviewerName: '',
      reviewerEmail: '',
      orderNumber: '',
      rating: 5,
      title: '',
      comment: '',
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">
          {lang === 'bn' ? 'রিভিউ' : 'Reviews'}
        </span>
      </nav>

      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-[var(--color-border)] pb-8 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[var(--color-ink-muted)]">
            Interactive preview · Sample fixtures only (unverified)
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {lang === 'bn' ? 'রিভিউ' : 'Reviews'}
          </h1>
          <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Every published review passes moderation first. Verified purchase badges are derived
            strictly on the server from qualifying non-demo Paid or Delivered orders.
          </p>
        </div>

        {average !== null && (
          <div className="shrink-0 text-left sm:text-right">
            <p className="font-display text-2xl font-semibold text-[var(--color-ink)] tabular-nums">
              {average.toFixed(1)} / 5
            </p>
            <p className="text-xs text-[var(--color-ink-muted)] tabular-nums">
              {SAMPLE_REVIEWS.length} sample fixtures · 0 verified
            </p>
          </div>
        )}
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section aria-label="Sample customer reviews" className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3 pb-5">
            <select
              aria-label="Filter reviews by rating"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="">All ratings</option>
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={String(r)}>
                  {r} {r === 1 ? 'star' : 'stars'}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter reviews by product"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="h-10 rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
            >
              <option value="">All products</option>
              {PREVIEW_PRODUCTS.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {lang === 'bn' ? p.nameBn : p.name}
                </option>
              ))}
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--color-ink)]">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-accent)]"
              />
              <span>Verified purchases only</span>
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-6 py-12 text-center">
              <h2 className="font-display text-2xl font-semibold text-[var(--color-ink)]">
                No matching reviews yet
              </h2>
              <p className="mt-2 max-w-md text-sm text-[var(--color-ink-secondary)]">
                {verifiedOnly
                  ? 'Sample fixtures are never marked as verified purchases. Verified badges appear only from qualifying non-demo orders on the live API.'
                  : 'Try clearing the rating or product filter to see all sample review fixtures.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setRatingFilter('');
                  setProductFilter('');
                  setVerifiedOnly(false);
                }}
                className="mt-6 min-h-[42px] rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((review) => {
                const product = PREVIEW_PRODUCTS.find((p) => p.slug === review.productSlug);
                return (
                  <article
                    key={review.id}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarRow rating={review.rating} />
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        Sample fixture · Unverified
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-base font-semibold text-[var(--color-ink)]">
                      {review.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                      {review.comment}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-ink-muted)]">
                      <span>{review.reviewerName}</span>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/products/${review.productSlug}`)}
                        className="font-medium text-[var(--color-accent)] hover:underline cursor-pointer"
                      >
                        {product ? (lang === 'bn' ? product.nameBn : product.name) : review.productSlug} →
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <aside className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6"
          >
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Write a review
            </h2>
            <p className="text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              All submissions enter a moderation queue before publication. Add an order reference
              to request server-side verified-purchase checking.
            </p>

            {submittedMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
              >
                <p className="font-semibold">Submitted for moderation</p>
                <p className="mt-0.5 text-[var(--color-ink)]">{submittedMessage}</p>
              </div>
            )}

            <div>
              <label htmlFor="pv-review-product" className="block text-xs font-semibold text-[var(--color-ink)]">
                Product *
              </label>
              <select
                id="pv-review-product"
                value={form.productSlug}
                onChange={(e) => setForm((p) => ({ ...p, productSlug: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              >
                {PREVIEW_PRODUCTS.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {lang === 'bn' ? p.nameBn : p.name}
                  </option>
                ))}
              </select>
              {errors.productSlug && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.productSlug}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-review-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Your name *
                </label>
                <input
                  id="pv-review-name"
                  type="text"
                  value={form.reviewerName}
                  onChange={(e) => setForm((p) => ({ ...p, reviewerName: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {errors.reviewerName && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.reviewerName}</p>}
              </div>

              <div>
                <label htmlFor="pv-review-rating" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Rating *
                </label>
                <select
                  id="pv-review-rating"
                  value={form.rating}
                  onChange={(e) => setForm((p) => ({ ...p, rating: Number(e.target.value) }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>
                      {r} {r === 1 ? 'star' : 'stars'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-review-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Email (optional, private)
                </label>
                <input
                  id="pv-review-email"
                  type="email"
                  value={form.reviewerEmail}
                  onChange={(e) => setForm((p) => ({ ...p, reviewerEmail: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {errors.reviewerEmail && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.reviewerEmail}</p>}
              </div>

              <div>
                <label htmlFor="pv-review-order" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Order ref (optional)
                </label>
                <input
                  id="pv-review-order"
                  type="text"
                  placeholder="EC-YYYYMMDD-XXXXXX"
                  value={form.orderNumber}
                  onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs"
                />
                {errors.orderNumber && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.orderNumber}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="pv-review-title" className="block text-xs font-semibold text-[var(--color-ink)]">
                Headline (optional)
              </label>
              <input
                id="pv-review-title"
                type="text"
                maxLength={120}
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              />
            </div>

            <div>
              <label htmlFor="pv-review-comment" className="block text-xs font-semibold text-[var(--color-ink)]">
                Your experience *
              </label>
              <textarea
                id="pv-review-comment"
                rows={4}
                value={form.comment}
                onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              {errors.comment && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.comment}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer"
            >
              Submit review
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}

export function PreviewContactView({
  lang,
  onNavigate,
}: {
  lang: Lang;
  onNavigate: (href: string) => void;
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewRef, setPreviewRef] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.replace(/[\s-]/g, '');
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 120) nextErrors.name = 'Enter your name (2–120 characters).';
    if (!email || !EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address so our team can reply.';
    if (phone && !BD_PHONE_PATTERN.test(phone)) nextErrors.phone = 'Enter a valid Bangladesh mobile number or leave it blank.';
    if (subject.length < 3 || subject.length > 140) nextErrors.subject = 'Enter a short subject (3–140 characters).';
    if (message.length < 10 || message.length > 2000) nextErrors.message = 'Write a message between 10 and 2,000 characters.';

    setErrors(nextErrors);
    setPreviewRef('');

    if (Object.keys(nextErrors).length > 0) return;

    const code = `MSG-PREVIEW-${Math.floor(100000 + Math.random() * 900000)}`;
    setPreviewRef(code);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">
          {lang === 'bn' ? 'যোগাযোগ' : 'Contact'}
        </span>
      </nav>

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === 'bn' ? 'সহায়তা' : 'Support'} · Interactive preview
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? 'যোগাযোগ' : 'Contact'}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          {lang === 'bn'
            ? 'পণ্য, অর্ডার বা সাধারণ কোনো প্রশ্ন থাকলে আমাদের লিখুন। ব্যক্তিগত অভিযোগ বা রিটার্ন ট্র্যাকিংয়ের জন্য নিচের নির্ধারিত পেজগুলো ব্যবহার করুন।'
            : 'Questions about products, sizing, or delivery in Bangladesh? Send our team a note below. For private complaint or return tracking, use the dedicated support workflows.'}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section aria-label="Contact inquiry form" className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-8"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                {lang === 'bn' ? 'একটি বার্তা পাঠান' : 'Send us a message'}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                Live submissions are stored via <span className="font-mono-code">POST /api/contact</span> and
                receive a reference code.
              </p>
            </div>

            {previewRef && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
              >
                <p className="font-semibold">Preview confirmation · Ref {previewRef}</p>
                <p className="mt-0.5 text-[var(--color-ink)]">
                  Validation passed. No real email or database record is saved in this preview.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-contact-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Your name *
                </label>
                <input
                  id="pv-contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {errors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="pv-contact-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Email address *
                </label>
                <input
                  id="pv-contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {errors.email && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-contact-phone" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Phone (optional, Bangladesh)
                </label>
                <input
                  id="pv-contact-phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm placeholder:text-[var(--color-ink-muted)]"
                />
                {errors.phone && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="pv-contact-subject" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Subject *
                </label>
                <input
                  id="pv-contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {errors.subject && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.subject}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="pv-contact-message" className="block text-xs font-semibold text-[var(--color-ink)]">
                Message *
              </label>
              <textarea
                id="pv-contact-message"
                rows={5}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2.5 text-sm"
              />
              {errors.message && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] cursor-pointer sm:w-auto"
            >
              Send message
            </button>
          </form>
        </section>

        <aside aria-label="Public contact channels and support links" className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Public contact channels
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              Public email, support hours, WhatsApp, and Messenger details are configured via
              environment variables before launch. No placeholder phone numbers or personal emails
              are hardcoded.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
            <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
              Order-specific support
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              To protect your privacy, complaints and return requests use dedicated workflows with
              private status tracking rather than this general contact form.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => onNavigate('/complaints')}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                Complaints
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/returns')}
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)] cursor-pointer"
              >
                Returns &amp; Refunds
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6 text-sm text-[var(--color-ink-secondary)]">
            <p className="font-semibold text-[var(--color-ink)]">Launch details</p>
            <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed">
              <li>· Service region: Bangladesh only</li>
              <li>· Currency: BDT (৳)</li>
              <li>· Checkout: Cash on Delivery (0 BDT COD fee) &amp; Contact-to-Order</li>
              <li>· Return window: 7 days from delivery, subject to staff review</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
