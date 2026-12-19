"use client";

import { useEffect, useState } from "react";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import {
  fetchReturnPolicy,
  RETURN_REASON_OPTIONS,
  RETURN_RESOLUTION_OPTIONS,
  submitReturnRequest,
} from "@/lib/support";
import Breadcrumbs from "./Breadcrumbs";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, SuccessNotice } from "./StatePanels";
import SupportOtpTracker from "./SupportOtpTracker";

const FALLBACK_POLICY = {
  windowDays: 7,
  summary:
    "Eligible items may be requested for return, exchange, or refund within 7 calendar days of delivery, subject to staff review.",
  eligibilityRules: [
    "Request must be submitted within 7 calendar days of the verified delivery date.",
    "Items must be unused, unwashed, and in original packaging with tags intact unless damaged or defective on arrival.",
    "Hygiene-sensitive opened infant care items may only qualify if defective, damaged, or wrong item delivered.",
    "Refund amounts and replacement eligibility are confirmed by staff after inspection.",
  ],
};

export default function ReturnsView() {
  const { lang } = useSitePreferences();
  const [policy, setPolicy] = useState(FALLBACK_POLICY);
  const [form, setForm] = useState({
    orderNumber: "",
    name: "",
    email: "",
    phone: "",
    reason: "damaged",
    resolutionPreference: "exchange",
    itemDetails: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let active = true;
    fetchReturnPolicy().then((result) => {
      if (active && result.ok && result.body.success === true && result.body.data) {
        setPolicy(result.body.data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);
    setConfirmation(null);

    const result = await submitReturnRequest(form);
    setSubmitting(false);

    if (!result.ok || result.body.success !== true) {
      setFieldErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setSubmitError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not submit your return request right now.",
        requestId: result.requestId,
      });
      return;
    }

    setConfirmation(result.body.data);
    setForm({
      orderNumber: "",
      name: "",
      email: "",
      phone: "",
      reason: "damaged",
      resolutionPreference: "exchange",
      itemDetails: "",
      description: "",
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "রিটার্ন ও রিফান্ড" : "Returns & Refunds" }]} />

      <header className="mt-6 max-w-3xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === "bn" ? "সহায়তা" : "Support"} · {policy.windowDays}-day review policy
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === "bn" ? "রিটার্ন ও রিফান্ড" : "Returns & Refunds"}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          {policy.summary}
        </p>
      </header>

      <section
        aria-label="Return eligibility guidelines"
        className="mt-8 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6"
      >
        <h2 className="font-display text-lg font-semibold text-[var(--color-ink)]">
          Eligibility guidelines ({policy.windowDays} days from delivery)
        </h2>
        <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:grid-cols-2">
          {policy.eligibilityRules.map((rule, idx) => (
            <li key={idx}>· {rule}</li>
          ))}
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
                Eligibility is checked server-side against your order delivery record when matched
                with your checkout email.
              </p>
            </div>

            {confirmation && (
              <SuccessNotice
                title={`Return request logged · Ref ${confirmation.referenceCode}`}
                message={confirmation.message}
              />
            )}

            {submitError && (
              <ErrorState
                title="Could not submit return request"
                message={submitError.message}
                requestId={submitError.requestId}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ret-order" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Order number *
                </label>
                <input
                  id="ret-order"
                  type="text"
                  required
                  placeholder="EC-YYYYMMDD-XXXXXX"
                  value={form.orderNumber}
                  onChange={(e) => setForm((p) => ({ ...p, orderNumber: e.target.value }))}
                  {...getFieldAriaProps("orderNumber", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs"
                />
                {fieldErrors.orderNumber && (
                  <p id="orderNumber-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.orderNumber}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="ret-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Full name *
                </label>
                <input
                  id="ret-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  {...getFieldAriaProps("name", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.name && (
                  <p id="name-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.name}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ret-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Checkout email *
                </label>
                <input
                  id="ret-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  {...getFieldAriaProps("email", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.email && (
                  <p id="email-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="ret-phone" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Phone (optional, Bangladesh)
                </label>
                <input
                  id="ret-phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  {...getFieldAriaProps("phone", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.phone && (
                  <p id="phone-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ret-reason" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Return reason *
                </label>
                <select
                  id="ret-reason"
                  value={form.reason}
                  onChange={(e) => setForm((p) => ({ ...p, reason: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {RETURN_REASON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ret-resolution" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Preferred outcome *
                </label>
                <select
                  id="ret-resolution"
                  value={form.resolutionPreference}
                  onChange={(e) => setForm((p) => ({ ...p, resolutionPreference: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {RETURN_RESOLUTION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ret-items" className="block text-xs font-semibold text-[var(--color-ink)]">
                Item(s) to return *
              </label>
              <input
                id="ret-items"
                type="text"
                required
                placeholder="e.g., Organic Muslin Swaddle Set (qty 1)"
                value={form.itemDetails}
                onChange={(e) => setForm((p) => ({ ...p, itemDetails: e.target.value }))}
                {...getFieldAriaProps("itemDetails", fieldErrors)}
                className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
              />
              {fieldErrors.itemDetails && (
                <p id="itemDetails-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.itemDetails}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="ret-description" className="block text-xs font-semibold text-[var(--color-ink)]">
                Condition &amp; details *
              </label>
              <textarea
                id="ret-description"
                rows={4}
                required
                minLength={15}
                maxLength={2000}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                {...getFieldAriaProps("description", fieldErrors)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2 text-sm"
              />
              {fieldErrors.description && (
                <p id="description-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.description}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60 sm:w-auto"
            >
              {submitting ? "Submitting..." : "Submit return request"}
            </button>
          </form>
        </section>

        <aside className="lg:col-span-5">
          <SupportOtpTracker
            key={confirmation?.referenceCode || "ret-tracker"}
            scope="return"
            defaultReferenceCode={confirmation?.referenceCode || ""}
          />
        </aside>
      </div>
    </div>
  );
}
