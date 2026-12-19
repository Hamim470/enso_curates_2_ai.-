"use client";

import Link from "next/link";
import { useState } from "react";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import { PUBLIC_CONTACT_LINKS } from "@/lib/navigation";
import { PUBLIC_SUPPORT_INFO, submitContactMessage } from "@/lib/trust";
import Breadcrumbs from "./Breadcrumbs";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, SuccessNotice } from "./StatePanels";

export default function ContactView() {
  const { lang } = useSitePreferences();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  const hasChannels = Boolean(
    PUBLIC_SUPPORT_INFO.email ||
      PUBLIC_SUPPORT_INFO.hours ||
      PUBLIC_CONTACT_LINKS.whatsappUrl ||
      PUBLIC_CONTACT_LINKS.messengerUrl,
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);
    setConfirmation(null);

    const result = await submitContactMessage({
      name: form.name,
      email: form.email,
      phone: form.phone,
      subject: form.subject,
      message: form.message,
    });

    setSubmitting(false);

    if (!result.ok || result.body.success !== true) {
      const mapped = result.body.success === false ? mapFieldErrors(result.body) : {};
      setFieldErrors(mapped);
      setSubmitError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not send your message right now. Please try again shortly.",
        requestId: result.requestId,
      });
      return;
    }

    setConfirmation({
      referenceCode: result.body.data?.referenceCode || "",
      message:
        result.body.data?.message ||
        "Thank you for reaching out. Our support team has received your message.",
    });
    setForm({
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs items={[{ label: lang === "bn" ? "যোগাযোগ" : "Contact" }]} />

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">
          {lang === "bn" ? "সহায়তা" : "Support"}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === "bn" ? "যোগাযোগ" : "Contact"}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          {lang === "bn"
            ? "পণ্য, অর্ডার বা সাধারণ কোনো প্রশ্ন থাকলে আমাদের লিখুন। ব্যক্তিগত অভিযোগ বা রিটার্ন ট্র্যাকিংয়ের জন্য নিচের নির্ধারিত পেজগুলো ব্যবহার করুন।"
            : "Questions about products, sizing, or delivery in Bangladesh? Send our team a note below. For private complaint or return tracking, use the dedicated support workflows."}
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
                {lang === "bn" ? "একটি বার্তা পাঠান" : "Send us a message"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
                Messages are reviewed by staff and assigned a reference code so you can follow up
                clearly.
              </p>
            </div>

            {confirmation && (
              <SuccessNotice
                title={
                  confirmation.referenceCode
                    ? `Message received · Ref ${confirmation.referenceCode}`
                    : "Message received"
                }
                message={confirmation.message}
              />
            )}

            {submitError && (
              <ErrorState
                title="Could not send message"
                message={submitError.message}
                requestId={submitError.requestId}
              />
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  Your name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  {...getFieldAriaProps("name", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors.name && (
                  <p id="name-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  Email address *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={160}
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  {...getFieldAriaProps("email", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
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
                <label
                  htmlFor="contact-phone"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  Phone (optional, Bangladesh)
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  {...getFieldAriaProps("phone", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors.phone && (
                  <p id="phone-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-[var(--color-ink)]"
                >
                  Subject *
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={140}
                  value={form.subject}
                  onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))}
                  {...getFieldAriaProps("subject", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors.subject && (
                  <p id="subject-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                minLength={10}
                maxLength={2000}
                value={form.message}
                onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                {...getFieldAriaProps("message", fieldErrors)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
              />
              {fieldErrors.message && (
                <p id="message-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 sm:w-auto"
            >
              {submitting ? "Sending..." : "Send message"}
            </button>
          </form>
        </section>

        <aside aria-label="Public contact channels and support links" className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Public contact channels
            </h2>
            {hasChannels ? (
              <dl className="mt-4 space-y-4 text-sm">
                {PUBLIC_SUPPORT_INFO.email && (
                  <div>
                    <dt className="text-xs font-medium text-[var(--color-ink-muted)]">Email</dt>
                    <dd className="mt-0.5 text-[var(--color-ink)]">
                      <a
                        href={`mailto:${PUBLIC_SUPPORT_INFO.email}`}
                        className="font-medium text-[var(--color-accent)] hover:underline"
                      >
                        {PUBLIC_SUPPORT_INFO.email}
                      </a>
                    </dd>
                  </div>
                )}
                {PUBLIC_SUPPORT_INFO.hours && (
                  <div>
                    <dt className="text-xs font-medium text-[var(--color-ink-muted)]">
                      Support hours
                    </dt>
                    <dd className="mt-0.5 text-[var(--color-ink)]">{PUBLIC_SUPPORT_INFO.hours}</dd>
                  </div>
                )}
                {PUBLIC_CONTACT_LINKS.whatsappUrl && (
                  <div>
                    <dt className="text-xs font-medium text-[var(--color-ink-muted)]">WhatsApp</dt>
                    <dd className="mt-0.5">
                      <a
                        href={PUBLIC_CONTACT_LINKS.whatsappUrl}
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--color-accent)] hover:underline"
                      >
                        Message on WhatsApp →
                      </a>
                    </dd>
                  </div>
                )}
                {PUBLIC_CONTACT_LINKS.messengerUrl && (
                  <div>
                    <dt className="text-xs font-medium text-[var(--color-ink-muted)]">Messenger</dt>
                    <dd className="mt-0.5">
                      <a
                        href={PUBLIC_CONTACT_LINKS.messengerUrl}
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--color-accent)] hover:underline"
                      >
                        Message on Messenger →
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                Public email, support hours, WhatsApp, and Messenger details are configured via
                environment variables before launch. Use the inquiry form alongside this notice in
                the meantime.
              </p>
            )}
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
              <Link
                href="/complaints"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-muted)]"
              >
                Complaints
              </Link>
              <Link
                href="/returns"
                className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[var(--color-surface-muted)]"
              >
                Returns &amp; Refunds
              </Link>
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
