"use client";

import { useState } from "react";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import { COMPLAINT_CATEGORY_OPTIONS, submitComplaint } from "@/lib/support";
import Breadcrumbs from "./Breadcrumbs";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, SuccessNotice } from "./StatePanels";
import SupportOtpTracker from "./SupportOtpTracker";

export default function ComplaintsView() {
  const { lang } = useSitePreferences();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    orderNumber: "",
    category: "product_quality",
    subject: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);
    setConfirmation(null);

    const result = await submitComplaint(form);
    setSubmitting(false);

    if (!result.ok || result.body.success !== true) {
      setFieldErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setSubmitError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not submit your complaint right now.",
        requestId: result.requestId,
      });
      return;
    }

    setConfirmation(result.body.data);
    setForm({
      name: "",
      email: "",
      phone: "",
      orderNumber: "",
      category: "product_quality",
      subject: "",
      description: "",
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "অভিযোগ" : "Complaints" }]} />

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === "bn" ? "সহায়তা" : "Support"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === "bn" ? "অভিযোগ" : "Complaints"}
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
                Our support team reviews every complaint confidentially and updates its status.
              </p>
            </div>

            {confirmation && (
              <SuccessNotice
                title={`Complaint logged · Ref ${confirmation.referenceCode}`}
                message={confirmation.message}
              />
            )}

            {submitError && (
              <ErrorState
                title="Could not submit complaint"
                message={submitError.message}
                requestId={submitError.requestId}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cmp-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Full name *
                </label>
                <input
                  id="cmp-name"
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

              <div>
                <label htmlFor="cmp-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Email address *
                </label>
                <input
                  id="cmp-email"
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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cmp-phone" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Phone (optional, Bangladesh)
                </label>
                <input
                  id="cmp-phone"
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

              <div>
                <label htmlFor="cmp-order" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Order ref (optional)
                </label>
                <input
                  id="cmp-order"
                  type="text"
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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cmp-category" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Category *
                </label>
                <select
                  id="cmp-category"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                >
                  {COMPLAINT_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cmp-subject" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Subject *
                </label>
                <input
                  id="cmp-subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  {...getFieldAriaProps("subject", fieldErrors)}
                  className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm"
                />
                {fieldErrors.subject && (
                  <p id="subject-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="cmp-description" className="block text-xs font-semibold text-[var(--color-ink)]">
                Describe the issue *
              </label>
              <textarea
                id="cmp-description"
                rows={5}
                required
                minLength={15}
                maxLength={2500}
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
              {submitting ? "Submitting..." : "Submit complaint"}
            </button>
          </form>
        </section>

        <aside className="lg:col-span-5">
          <SupportOtpTracker
            key={confirmation?.referenceCode || "cmp-tracker"}
            scope="complaint"
            defaultReferenceCode={confirmation?.referenceCode || ""}
          />
        </aside>
      </div>
    </div>
  );
}
