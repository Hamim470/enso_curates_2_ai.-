import { useState, type FormEvent } from 'react';

type Lang = 'en' | 'bn';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^(?:\+?880|0)1[3-9]\d{8}$/;
const ORDER_REF_PATTERN = /^EC-\d{8}-[A-F0-9]{6}$/;
const SUPPORT_REF_PATTERN = /^(?:CMP|RET)-\d{8}-[A-F0-9]{8}$/;

const COMPLAINT_CATEGORIES = [
  { value: 'product_quality', label: 'Product quality' },
  { value: 'wrong_item', label: 'Wrong item received' },
  { value: 'damaged_delivery', label: 'Damaged during delivery' },
  { value: 'delivery_delay', label: 'Delivery delay' },
  { value: 'billing_inquiry', label: 'Billing / COD inquiry' },
  { value: 'other', label: 'Other issue' },
];

const RETURN_REASONS = [
  { value: 'damaged', label: 'Damaged on arrival' },
  { value: 'defective', label: 'Defective item' },
  { value: 'wrong_item', label: 'Wrong item delivered' },
  { value: 'size_issue', label: 'Size / fit issue' },
  { value: 'not_as_described', label: 'Not as described' },
  { value: 'other', label: 'Other reason' },
];

const RETURN_RESOLUTIONS = [
  { value: 'refund', label: 'Refund' },
  { value: 'exchange', label: 'Exchange' },
  { value: 'store_credit', label: 'Store credit' },
];

function PreviewOtpCard({ scope }: { scope: 'complaint' | 'return' }) {
  const prefix = scope === 'return' ? 'RET' : 'CMP';
  const [referenceCode, setReferenceCode] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function handleRequest(event: FormEvent) {
    event.preventDefault();
    const ref = referenceCode.trim().toUpperCase();
    const em = email.trim().toLowerCase();

    if (!SUPPORT_REF_PATTERN.test(ref) || !ref.startsWith(`${prefix}-`)) {
      setError(`Enter a valid ${prefix}-YYYYMMDD-XXXXXXXX reference code.`);
      setNotice('');
      return;
    }
    if (!EMAIL_PATTERN.test(em)) {
      setError('Enter a valid email address.');
      setNotice('');
      return;
    }

    setError('');
    setNotice(
      'Preview check passed. On the live Express API, if a matching record exists, a hashed 6-digit OTP is emailed via SMTP and verified before unlocking private status.',
    );
  }

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
      <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
        Track private status
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
        Protected by one-time 6-digit Email OTP verification. Short-lived access tokens stay only in
        memory and are never saved in browser storage.
      </p>

      {error && (
        <p role="alert" className="mt-4 text-xs text-[var(--color-error)]">
          {error}
        </p>
      )}
      {notice && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink)]"
        >
          {notice}
        </div>
      )}

      <form onSubmit={handleRequest} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor={`pv-${scope}-track-ref`}
            className="block text-xs font-semibold text-[var(--color-ink)]"
          >
            Reference code *
          </label>
          <input
            id={`pv-${scope}-track-ref`}
            type="text"
            placeholder={`${prefix}-YYYYMMDD-XXXXXXXX`}
            value={referenceCode}
            onChange={(e) => setReferenceCode(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs"
          />
        </div>

        <div>
          <label
            htmlFor={`pv-${scope}-track-email`}
            className="block text-xs font-semibold text-[var(--color-ink)]"
          >
            Email used on submission *
          </label>
          <input
            id={`pv-${scope}-track-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] cursor-pointer"
        >
          Send verification code
        </button>
      </form>
    </div>
  );
}

export function PreviewComplaintsView({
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
    orderNumber: '',
    category: 'product_quality',
    subject: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewRef, setPreviewRef] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.replace(/[\s-]/g, '');
    const orderNumber = form.orderNumber.trim().toUpperCase();
    const subject = form.subject.trim();
    const description = form.description.trim();

    if (name.length < 2) nextErrors.name = 'Enter your full name (2–120 characters).';
    if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter a valid email address.';
    if (phone && !BD_PHONE_PATTERN.test(phone)) nextErrors.phone = 'Enter a valid Bangladesh mobile number.';
    if (orderNumber && !ORDER_REF_PATTERN.test(orderNumber)) nextErrors.orderNumber = 'Expected EC-YYYYMMDD-XXXXXX.';
    if (subject.length < 4) nextErrors.subject = 'Enter a clear subject (4–140 characters).';
    if (description.length < 15) nextErrors.description = 'Describe the issue using at least 15 characters.';

    setErrors(nextErrors);
    setPreviewRef('');
    if (Object.keys(nextErrors).length > 0) return;

    const hex = Math.floor(0x10000000 + Math.random() * 0xefffffff).toString(16).toUpperCase();
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    setPreviewRef(`CMP-${datePart}-${hex}`);
    setForm({
      name: '',
      email: '',
      phone: '',
      orderNumber: '',
      category: 'product_quality',
      subject: '',
      description: '',
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">
          {lang === 'bn' ? 'অভিযোগ' : 'Complaints'}
        </span>
      </nav>

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === 'bn' ? 'সহায়তা' : 'Support'} · Interactive preview
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? 'অভিযোগ' : 'Complaints'}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          Submit a complaint privately and receive a non-guessable reference code. Status updates
          are never public and require one-time Email OTP verification.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section aria-label="Submit a complaint" className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-8"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                File a complaint
              </h2>
              <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                Live submissions post to <span className="font-mono-code">POST /api/complaints</span>.
              </p>
            </div>

            {previewRef && (
              <div
                role="status"
                className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
              >
                <p className="font-semibold">Preview logged · Ref {previewRef}</p>
                <p className="mt-0.5 text-[var(--color-ink)]">
                  No real database record is saved in preview. In production, use this code and your
                  email for one-time OTP verification.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-cmp-name" className="block text-xs font-semibold text-[var(--color-ink)]">Full name *</label>
                <input id="pv-cmp-name" type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="pv-cmp-email" className="block text-xs font-semibold text-[var(--color-ink)]">Email address *</label>
                <input id="pv-cmp-email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.email && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-cmp-phone" className="block text-xs font-semibold text-[var(--color-ink)]">Phone (optional, Bangladesh)</label>
                <input id="pv-cmp-phone" type="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.phone && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.phone}</p>}
              </div>
              <div>
                <label htmlFor="pv-cmp-order" className="block text-xs font-semibold text-[var(--color-ink)]">Order ref (optional)</label>
                <input id="pv-cmp-order" type="text" placeholder="EC-YYYYMMDD-XXXXXX" value={form.orderNumber} onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs" />
                {errors.orderNumber && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.orderNumber}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-cmp-category" className="block text-xs font-semibold text-[var(--color-ink)]">Category *</label>
                <select id="pv-cmp-category" value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  {COMPLAINT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pv-cmp-subject" className="block text-xs font-semibold text-[var(--color-ink)]">Subject *</label>
                <input id="pv-cmp-subject" type="text" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.subject && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.subject}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="pv-cmp-desc" className="block text-xs font-semibold text-[var(--color-ink)]">Describe the issue *</label>
              <textarea id="pv-cmp-desc" rows={4} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm" />
              {errors.description && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.description}</p>}
            </div>

            <button type="submit" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer sm:w-auto">
              Submit complaint
            </button>
          </form>
        </section>

        <aside className="lg:col-span-5">
          <PreviewOtpCard scope="complaint" />
        </aside>
      </div>
    </div>
  );
}

export function PreviewReturnsView({
  lang,
  onNavigate,
}: {
  lang: Lang;
  onNavigate: (href: string) => void;
}) {
  const [form, setForm] = useState({
    orderNumber: '',
    name: '',
    email: '',
    phone: '',
    reason: 'damaged',
    resolutionPreference: 'exchange',
    itemDetails: '',
    description: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [previewRef, setPreviewRef] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const orderNumber = form.orderNumber.trim().toUpperCase();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const phone = form.phone.replace(/[\s-]/g, '');
    const itemDetails = form.itemDetails.trim();
    const description = form.description.trim();

    if (!ORDER_REF_PATTERN.test(orderNumber)) nextErrors.orderNumber = 'Enter a valid order number (EC-YYYYMMDD-XXXXXX).';
    if (name.length < 2) nextErrors.name = 'Enter your full name (2–120 characters).';
    if (!EMAIL_PATTERN.test(email)) nextErrors.email = 'Enter the checkout email address.';
    if (phone && !BD_PHONE_PATTERN.test(phone)) nextErrors.phone = 'Enter a valid Bangladesh mobile number.';
    if (itemDetails.length < 3) nextErrors.itemDetails = 'List the item(s) to return.';
    if (description.length < 15) nextErrors.description = 'Provide details using at least 15 characters.';

    setErrors(nextErrors);
    setPreviewRef('');
    if (Object.keys(nextErrors).length > 0) return;

    const hex = Math.floor(0x10000000 + Math.random() * 0xefffffff).toString(16).toUpperCase();
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    setPreviewRef(`RET-${datePart}-${hex}`);
    setForm({
      orderNumber: '',
      name: '',
      email: '',
      phone: '',
      reason: 'damaged',
      resolutionPreference: 'exchange',
      itemDetails: '',
      description: '',
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[var(--color-ink)] cursor-pointer">
          {lang === 'bn' ? 'হোম' : 'Home'}
        </button>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-[var(--color-ink-secondary)]">
          {lang === 'bn' ? 'রিটার্ন ও রিফান্ড' : 'Returns & Refunds'}
        </span>
      </nav>

      <header className="mt-6 max-w-3xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === 'bn' ? 'সহায়তা' : 'Support'} · 7-day review policy · Interactive preview
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === 'bn' ? 'রিটার্ন ও রিফান্ড' : 'Returns & Refunds'}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          Eligible items may be requested for return, exchange, or refund within 7 calendar days of
          delivery, subject to staff review.
        </p>
      </header>

      <section className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
        <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
          Eligibility guidelines (7 days from delivery)
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:grid-cols-2">
          <li>· Request must be submitted within 7 calendar days of the verified delivery date.</li>
          <li>· Items must be unused, unwashed, and in original packaging unless damaged or defective.</li>
          <li>· Opened hygiene-sensitive infant items qualify only if damaged, defective, or wrong item.</li>
          <li>· Refund amounts and replacement eligibility are confirmed by staff after inspection.</li>
        </ul>
      </section>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <section aria-label="Submit a return request" className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6 sm:p-8"
          >
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
                Request a return or refund
              </h2>
              <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                Live submissions check delivery window eligibility server-side via{' '}
                <span className="font-mono-code">POST /api/returns</span>.
              </p>
            </div>

            {previewRef && (
              <div
                role="status"
                className="rounded-lg border border-[var(--color-success-border)] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
              >
                <p className="font-semibold">Preview logged · Ref {previewRef}</p>
                <p className="mt-0.5 text-[var(--color-ink)]">
                  Validation passed. No real order lookup or database record occurs in preview.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-ret-order" className="block text-xs font-semibold text-[var(--color-ink)]">Order number *</label>
                <input id="pv-ret-order" type="text" placeholder="EC-YYYYMMDD-XXXXXX" value={form.orderNumber} onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono-code text-xs" />
                {errors.orderNumber && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.orderNumber}</p>}
              </div>
              <div>
                <label htmlFor="pv-ret-name" className="block text-xs font-semibold text-[var(--color-ink)]">Full name *</label>
                <input id="pv-ret-name" type="text" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.name && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.name}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-ret-email" className="block text-xs font-semibold text-[var(--color-ink)]">Checkout email *</label>
                <input id="pv-ret-email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.email && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="pv-ret-phone" className="block text-xs font-semibold text-[var(--color-ink)]">Phone (optional, Bangladesh)</label>
                <input id="pv-ret-phone" type="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
                {errors.phone && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pv-ret-reason" className="block text-xs font-semibold text-[var(--color-ink)]">Return reason *</label>
                <select id="pv-ret-reason" value={form.reason} onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  {RETURN_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pv-ret-res" className="block text-xs font-semibold text-[var(--color-ink)]">Preferred outcome *</label>
                <select id="pv-ret-res" value={form.resolutionPreference} onChange={(e) => setForm((p) => ({ ...p, resolutionPreference: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm">
                  {RETURN_RESOLUTIONS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="pv-ret-items" className="block text-xs font-semibold text-[var(--color-ink)]">Item(s) to return *</label>
              <input id="pv-ret-items" type="text" placeholder="e.g., Organic Muslin Swaddle Set (qty 1)" value={form.itemDetails} onChange={(e) => setForm((p) => ({ ...p, itemDetails: e.target.value }))} className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm" />
              {errors.itemDetails && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.itemDetails}</p>}
            </div>

            <div>
              <label htmlFor="pv-ret-desc" className="block text-xs font-semibold text-[var(--color-ink)]">Condition &amp; details *</label>
              <textarea id="pv-ret-desc" rows={4} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm" />
              {errors.description && <p className="mt-1 text-xs text-[var(--color-error)]">{errors.description}</p>}
            </div>

            <button type="submit" className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] cursor-pointer sm:w-auto">
              Submit return request
            </button>
          </form>
        </section>

        <aside className="lg:col-span-5">
          <PreviewOtpCard scope="return" />
        </aside>
      </div>
    </div>
  );
}
