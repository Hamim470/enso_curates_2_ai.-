"use client";

import Link from "next/link";
import { useState } from "react";
import { formatBdt } from "@/lib/catalog";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import {
  DELIVERY_ZONES,
  PAYMENT_METHODS,
  buildContactOrderMessage,
  buildMessengerOrderUrl,
  buildWhatsAppOrderUrl,
  getDeliveryFee,
  submitOrder,
} from "@/lib/orders";
import Breadcrumbs from "./Breadcrumbs";
import { useCart } from "./CartProvider";
import { useSitePreferences } from "./SitePreferencesProvider";
import { ErrorState, LoadingState } from "./StatePanels";

export default function CheckoutView() {
  const { lang } = useSitePreferences();
  const { items, hydrated, subtotalBdt, clearCart } = useCart();

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    notes: "",
  });
  const [deliveryZone, setDeliveryZone] = useState("inside_dhaka");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);

  if (!hydrated) {
    return <LoadingState label="Loading checkout..." />;
  }

  if (confirmation) {
    const handoffMessage = buildContactOrderMessage({
      orderNumber: confirmation.orderNumber,
      items: confirmation.items,
      totalBdt: confirmation.totalBdt,
      customerName: customer.name,
    });
    const whatsappUrl = buildWhatsAppOrderUrl(handoffMessage);
    const messengerUrl = buildMessengerOrderUrl();

    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-16">
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-[var(--color-success-border)] bg-[var(--color-success-bg)] p-6 sm:p-8"
        >
          <p className="text-xs font-semibold text-[var(--color-success)]">
            {confirmation.status}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--color-ink)]">
            Order request received
          </h1>
          <p className="mt-2 font-mono text-sm text-[var(--color-ink)] tabular-nums">
            Reference: {confirmation.orderNumber}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {confirmation.nextSteps}
          </p>

          <dl className="mt-6 space-y-2 border-t border-[var(--color-success-border)] pt-5 text-sm">
            {confirmation.items.map((item) => (
              <div key={item.slug} className="flex justify-between gap-4">
                <dt className="text-[var(--color-ink)]">
                  {item.name} × {item.quantity}
                </dt>
                <dd className="tabular-nums text-[var(--color-ink-secondary)]">
                  {formatBdt(item.lineTotalBdt)}
                </dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 pt-2">
              <dt className="text-[var(--color-ink-secondary)]">Delivery fee</dt>
              <dd className="tabular-nums text-[var(--color-ink-secondary)]">
                {formatBdt(confirmation.deliveryFeeBdt)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[var(--color-success-border)] pt-3 font-semibold text-[var(--color-ink)]">
              <dt>Server-confirmed total</dt>
              <dd className="tabular-nums">{formatBdt(confirmation.totalBdt)}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
              >
                Send reference on WhatsApp
              </a>
            )}
            {messengerUrl && (
              <a
                href={messengerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-accent)]"
              >
                Message on Messenger
              </a>
            )}
            <Link
              href="/products/shop-all"
              className="inline-flex min-h-[42px] items-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold text-[var(--color-ink)]">
          Your bag is empty
        </h1>
        <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
          Add at least one available product before proceeding to checkout.
        </p>
        <Link
          href="/products/shop-all"
          className="mt-6 inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)]"
        >
          Browse Shop All
        </Link>
      </div>
    );
  }

  const deliveryFeeBdt = getDeliveryFee(deliveryZone);
  const estimatedTotalBdt = subtotalBdt + deliveryFeeBdt;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setFieldErrors({});
    setSubmitError(null);

    const result = await submitOrder({
      items: items.map((item) => ({ slug: item.slug, quantity: item.quantity })),
      customer,
      deliveryZone,
      paymentMethod,
    });

    setSubmitting(false);

    if (!result.ok || result.body.success !== true) {
      const mapped = result.body.success === false ? mapFieldErrors(result.body) : {};
      setFieldErrors(mapped);
      setSubmitError({
        message:
          result.body.success === false
            ? result.body.error.message
            : "We could not submit your order right now.",
        requestId: result.requestId,
      });
      return;
    }

    setConfirmation(result.body.data);
    clearCart();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { label: lang === "bn" ? "আপনার ব্যাগ" : "Bag", href: "/cart" },
        ]}
      />

      <header className="mt-6 max-w-2xl border-b border-[var(--color-border)] pb-8">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl">
          {lang === "bn" ? "চেকআউট" : "Checkout"}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          Place your order with Cash on Delivery or Contact to Order. Online payment gateways
          are deferred in this free build.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <form onSubmit={handleSubmit} noValidate className="space-y-8 lg:col-span-7">
          {submitError && (
            <ErrorState
              title="Order could not be submitted"
              message={submitError.message}
              requestId={submitError.requestId}
            />
          )}

          <section aria-labelledby="delivery-details-heading" className="space-y-4">
            <h2 id="delivery-details-heading" className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Delivery details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-name" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Full name *
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  value={customer.name}
                  onChange={(e) => setCustomer((prev) => ({ ...prev, name: e.target.value }))}
                  {...getFieldAriaProps("customer.name", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors["customer.name"] && (
                  <p id="customer.name-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors["customer.name"]}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="customer-phone" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Bangladesh mobile *
                </label>
                <input
                  id="customer-phone"
                  type="tel"
                  required
                  placeholder="017XXXXXXXX"
                  value={customer.phone}
                  onChange={(e) => setCustomer((prev) => ({ ...prev, phone: e.target.value }))}
                  {...getFieldAriaProps("customer.phone", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] tabular-nums focus:border-[var(--color-accent)]"
                />
                {fieldErrors["customer.phone"] && (
                  <p id="customer.phone-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors["customer.phone"]}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="customer-email" className="block text-xs font-semibold text-[var(--color-ink)]">
                  Email (optional)
                </label>
                <input
                  id="customer-email"
                  type="email"
                  value={customer.email}
                  onChange={(e) => setCustomer((prev) => ({ ...prev, email: e.target.value }))}
                  {...getFieldAriaProps("customer.email", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors["customer.email"] && (
                  <p id="customer.email-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors["customer.email"]}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="customer-city" className="block text-xs font-semibold text-[var(--color-ink)]">
                  District / City *
                </label>
                <input
                  id="customer-city"
                  type="text"
                  required
                  placeholder="Dhaka, Chattogram, Sylhet..."
                  value={customer.city}
                  onChange={(e) => setCustomer((prev) => ({ ...prev, city: e.target.value }))}
                  {...getFieldAriaProps("customer.city", fieldErrors)}
                  className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
                />
                {fieldErrors["customer.city"] && (
                  <p id="customer.city-error" className="mt-1 text-xs text-[var(--color-error)]">
                    {fieldErrors["customer.city"]}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="customer-address" className="block text-xs font-semibold text-[var(--color-ink)]">
                Full delivery address *
              </label>
              <textarea
                id="customer-address"
                rows={3}
                required
                placeholder="House / flat, road, area, landmark"
                value={customer.address}
                onChange={(e) => setCustomer((prev) => ({ ...prev, address: e.target.value }))}
                {...getFieldAriaProps("customer.address", fieldErrors)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
              />
              {fieldErrors["customer.address"] && (
                <p id="customer.address-error" className="mt-1 text-xs text-[var(--color-error)]">
                  {fieldErrors["customer.address"]}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="customer-notes" className="block text-xs font-semibold text-[var(--color-ink)]">
                Delivery notes (optional)
              </label>
              <textarea
                id="customer-notes"
                rows={2}
                maxLength={500}
                value={customer.notes}
                onChange={(e) => setCustomer((prev) => ({ ...prev, notes: e.target.value }))}
                {...getFieldAriaProps("customer.notes", fieldErrors)}
                className="mt-1.5 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 py-2.5 text-sm text-[var(--color-ink)] focus:border-[var(--color-accent)]"
              />
            </div>
          </section>

          <fieldset className="space-y-3 border-t border-[var(--color-border)] pt-6">
            <legend className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Delivery area
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DELIVERY_ZONES.map((zone) => {
                const selected = deliveryZone === zone.value;
                return (
                  <label
                    key={zone.value}
                    className={`flex cursor-pointer flex-col rounded-xl border p-4 transition-colors ${
                      selected
                        ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-border-strong)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                        <input
                          type="radio"
                          name="deliveryZone"
                          value={zone.value}
                          checked={selected}
                          onChange={() => setDeliveryZone(zone.value)}
                          className="accent-[var(--color-accent)]"
                        />
                        {lang === "bn" ? zone.labelBn : zone.label}
                      </span>
                      <span className="text-sm font-semibold text-[var(--color-ink)] tabular-nums">
                        {formatBdt(zone.feeBdt)}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="space-y-3 border-t border-[var(--color-border)] pt-6">
            <legend className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Order method
            </legend>
            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const selected = paymentMethod === method.value;
                return (
                  <label
                    key={method.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      selected
                        ? "border-[var(--color-accent)] bg-[var(--color-accent-soft)]"
                        : "border-[var(--color-border)] bg-[var(--color-canvas)] hover:border-[var(--color-border-strong)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.value}
                      checked={selected}
                      onChange={() => setPaymentMethod(method.value)}
                      className="mt-1 accent-[var(--color-accent)]"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[var(--color-ink)]">
                        {lang === "bn" ? method.labelBn : method.label}
                      </span>
                      <span className="mt-0.5 block text-xs text-[var(--color-ink-secondary)]">
                        {method.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-[var(--color-ink-muted)]">
              Online card/MFS checkout is excluded in the free build. No payment card data is collected.
            </p>
          </fieldset>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-md bg-[var(--color-accent)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--color-accent-hover)] disabled:opacity-60 sm:w-auto"
          >
            {submitting
              ? "Placing order..."
              : paymentMethod === "COD"
                ? `Place COD order · ${formatBdt(estimatedTotalBdt)}`
                : `Save order reference · ${formatBdt(estimatedTotalBdt)}`}
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-6">
            <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
              Order Summary
            </h2>
            <ul className="mt-5 space-y-3 border-b border-[var(--color-border)] pb-5 text-sm">
              {items.map((item) => (
                <li key={item.slug} className="flex justify-between gap-4">
                  <span className="text-[var(--color-ink)]">
                    {lang === "bn" && item.nameBn ? item.nameBn : item.name} × {item.quantity}
                  </span>
                  <span className="shrink-0 tabular-nums text-[var(--color-ink-secondary)]">
                    {formatBdt(item.priceBdt * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-secondary)]">Subtotal</dt>
                <dd className="tabular-nums text-[var(--color-ink)]">{formatBdt(subtotalBdt)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--color-ink-secondary)]">Estimated delivery</dt>
                <dd className="tabular-nums text-[var(--color-ink)]">{formatBdt(deliveryFeeBdt)}</dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-ink)]">
                <dt>Total (BDT)</dt>
                <dd className="tabular-nums">{formatBdt(estimatedTotalBdt)}</dd>
              </div>
            </dl>
            <p className="mt-4 text-xs leading-relaxed text-[var(--color-ink-muted)]">
              Final prices, stock, and totals are calculated authoritatively on the server upon submission.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
