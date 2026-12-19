"use client";

import { useState } from "react";
import { getFieldAriaProps, mapFieldErrors } from "@/lib/forms";
import {
  fetchPrivateComplaint,
  fetchPrivateReturn,
  requestSupportOtp,
  verifySupportOtp,
} from "@/lib/support";
import { ErrorState, SuccessNotice } from "./StatePanels";

const STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under review",
  awaiting_customer: "Awaiting customer",
  approved: "Approved",
  rejected: "Rejected",
  resolved: "Resolved",
  closed: "Closed",
  completed: "Completed",
};

const ELIGIBILITY_LABELS = {
  within_window: "Within 7-day delivery window",
  pending_verification: "Pending order verification",
  outside_window: "Outside 7-day window (logged for review)",
};

/**
 * Shared Email OTP verification and private status lookup widget.
 * Keeps the short-lived Bearer access token strictly in React memory (never localStorage).
 *
 * @param {{ scope: "complaint" | "return", defaultReferenceCode?: string }} props
 */
export default function SupportOtpTracker({ scope, defaultReferenceCode = "" }) {
  const prefix = scope === "return" ? "RET" : "CMP";
  const label = scope === "return" ? "return request" : "complaint";

  const [step, setStep] = useState("request"); // "request" | "verify" | "unlocked"
  const [referenceCode, setReferenceCode] = useState(defaultReferenceCode);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorInfo, setErrorInfo] = useState(null);
  const [infoMessage, setInfoMessage] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [record, setRecord] = useState(null);

  async function handleRequestOtp(event) {
    event.preventDefault();
    setBusy(true);
    setFieldErrors({});
    setErrorInfo(null);
    setInfoMessage("");

    const result = await requestSupportOtp({
      scope,
      referenceCode: referenceCode.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
    });

    setBusy(false);

    if (!result.ok || result.body.success !== true) {
      setFieldErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not request a verification code right now.",
        requestId: result.requestId,
      });
      return;
    }

    setInfoMessage(
      result.body.data?.message ||
        "If a matching record exists, a 6-digit verification code has been sent.",
    );
    setStep("verify");
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    setBusy(true);
    setFieldErrors({});
    setErrorInfo(null);

    const result = await verifySupportOtp({
      scope,
      referenceCode: referenceCode.trim().toUpperCase(),
      email: email.trim().toLowerCase(),
      code: code.trim(),
    });

    setBusy(false);

    if (!result.ok || result.body.success !== true) {
      setFieldErrors(result.body.success === false ? mapFieldErrors(result.body) : {});
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Could not verify the code right now.",
        requestId: result.requestId,
      });
      return;
    }

    // Hold token purely in memory; never persist to browser storage.
    setAccessToken(result.body.data?.accessToken || "");
    setRecord(result.body.data?.record || null);
    setCode("");
    setStep("unlocked");
  }

  async function handleRefreshStatus() {
    if (!accessToken || !record?.referenceCode) return;
    setBusy(true);
    setErrorInfo(null);
    const fetcher = scope === "return" ? fetchPrivateReturn : fetchPrivateComplaint;
    const result = await fetcher(record.referenceCode, accessToken);
    setBusy(false);

    if (!result.ok || result.body.success !== true) {
      setErrorInfo({
        message:
          result.body.success === false
            ? result.body.error.message
            : "Session expired. Please verify with a new email code.",
        requestId: result.requestId,
      });
      if (result.status === 401) {
        setAccessToken("");
        setRecord(null);
        setStep("request");
      }
      return;
    }

    setRecord(result.body.data);
  }

  function handleLock() {
    setAccessToken("");
    setRecord(null);
    setCode("");
    setInfoMessage("");
    setErrorInfo(null);
    setFieldErrors({});
    setStep("request");
  }

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[var(--color-ink)]">
            Track private status
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            Protected with a one-time 6-digit email verification code. Access expires after 15
            minutes and is never stored in your browser.
          </p>
        </div>
      </div>

      {infoMessage && step === "verify" && (
        <div className="mt-4">
          <SuccessNotice title="Check your email" message={infoMessage} />
        </div>
      )}

      {errorInfo && (
        <div className="mt-4">
          <ErrorState
            title="Verification issue"
            message={errorInfo.message}
            requestId={errorInfo.requestId}
          />
        </div>
      )}

      {step === "unlocked" && record ? (
        <div className="mt-5 space-y-4">
          <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-medium text-[var(--color-ink)]">
                {record.referenceCode}
              </p>
              <span className="rounded bg-[var(--color-accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent)]">
                {STATUS_LABELS[record.status] || record.status}
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              {record.subject && (
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Subject</dt>
                  <dd className="mt-0.5 font-medium text-[var(--color-ink)]">{record.subject}</dd>
                </div>
              )}
              {record.orderNumber && (
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Order reference</dt>
                  <dd className="mt-0.5 font-mono text-[var(--color-ink)]">{record.orderNumber}</dd>
                </div>
              )}
              {record.itemDetails && (
                <div>
                  <dt className="text-[var(--color-ink-muted)]">Item(s)</dt>
                  <dd className="mt-0.5 text-[var(--color-ink)]">{record.itemDetails}</dd>
                </div>
              )}
              {record.eligibilityStatus && (
                <div>
                  <dt className="text-[var(--color-ink-muted)]">7-day eligibility check</dt>
                  <dd className="mt-0.5 font-medium text-[var(--color-ink)]">
                    {ELIGIBILITY_LABELS[record.eligibilityStatus] || record.eligibilityStatus}
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[var(--color-ink-muted)]">Verified email</dt>
                <dd className="mt-0.5 text-[var(--color-ink)]">{record.maskedEmail}</dd>
              </div>
              <div>
                <dt className="text-[var(--color-ink-muted)]">Latest update</dt>
                <dd className="mt-0.5 leading-relaxed text-[var(--color-ink-secondary)]">
                  {record.customerMessage}
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={handleRefreshStatus}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[var(--color-border-strong)] px-4 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-60"
            >
              {busy ? "Refreshing..." : "Refresh status"}
            </button>
            <button
              type="button"
              onClick={handleLock}
              className="inline-flex min-h-[40px] items-center rounded-md px-3 text-xs font-medium text-[var(--color-accent)] hover:underline"
            >
              Lock &amp; clear view
            </button>
          </div>
        </div>
      ) : step === "verify" ? (
        <form onSubmit={handleVerifyOtp} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={`${scope}-otp-code`}
              className="block text-xs font-semibold text-[var(--color-ink)]"
            >
              6-digit verification code *
            </label>
            <input
              id={`${scope}-otp-code`}
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              {...getFieldAriaProps("code", fieldErrors)}
              className="mt-1.5 h-11 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-base tracking-[0.25em] text-[var(--color-ink)]"
            />
            {fieldErrors.code && (
              <p id="code-error" className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.code}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[42px] items-center rounded-md bg-[var(--color-accent)] px-5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] disabled:opacity-60"
            >
              {busy ? "Verifying..." : `Unlock ${label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep("request");
                setErrorInfo(null);
              }}
              className="text-xs font-medium text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)] hover:underline"
            >
              Request a new code
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleRequestOtp} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={`${scope}-track-ref`}
              className="block text-xs font-semibold text-[var(--color-ink)]"
            >
              Reference code *
            </label>
            <input
              id={`${scope}-track-ref`}
              type="text"
              placeholder={`${prefix}-YYYYMMDD-XXXXXXXX`}
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              {...getFieldAriaProps("referenceCode", fieldErrors)}
              className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 font-mono text-xs text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]"
            />
            {fieldErrors.referenceCode && (
              <p id="referenceCode-error" className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.referenceCode}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${scope}-track-email`}
              className="block text-xs font-semibold text-[var(--color-ink)]"
            >
              Email used on submission *
            </label>
            <input
              id={`${scope}-track-email`}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              {...getFieldAriaProps("email", fieldErrors)}
              className="mt-1.5 h-10 w-full rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-3 text-sm text-[var(--color-ink)]"
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1 text-xs text-[var(--color-error)]">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-md border border-[var(--color-border-strong)] bg-[var(--color-canvas)] px-5 text-sm font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-60"
          >
            {busy ? "Sending code..." : "Send verification code"}
          </button>
        </form>
      )}
    </div>
  );
}
