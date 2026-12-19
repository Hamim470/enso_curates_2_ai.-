import { AppError, ERROR_CODES } from "../lib/errors.js";
import { createSupportMailer } from "../lib/mailer.js";
import {
  generateOtpCode,
  generateReferenceCode,
  hashEmail,
  hashOtpCode,
  OTP_COOLDOWN_MS,
  OTP_MAX_ATTEMPTS,
  OTP_TTL_MS,
  safeEqualHex,
  signSupportAccessToken,
  SUPPORT_TOKEN_TTL_SECONDS,
  verifySupportAccessToken,
} from "../lib/supportSecurity.js";
import {
  evaluateReturnEligibility,
  normalizeSupportReferenceCode,
  parseCreateComplaintPayload,
  parseCreateReturnPayload,
  parseOtpRequestPayload,
  parseOtpVerifyPayload,
  RETURN_POLICY,
  toPrivateComplaintStatus,
  toPrivateReturnStatus,
} from "../lib/supportValidation.js";

const GENERIC_OTP_SENT_MESSAGE =
  "If a matching record exists for this reference code and email, a 6-digit verification code has been sent.";

/**
 * Creates Slice 9 (Complaints + Email OTP) and Slice 10 (Returns & Refunds) service.
 *
 * @param {object} repository
 * @param {{ mailer?: { sendSupportOtpEmail: Function }, tokenSecret?: string, now?: () => Date }} [options]
 */
export function createSupportService(repository, options = {}) {
  const mailer = options.mailer || createSupportMailer();
  const tokenSecret = options.tokenSecret;
  const nowFn = options.now || (() => new Date());

  return {
    getReturnPolicy() {
      return RETURN_POLICY;
    },

    async submitComplaint(body) {
      const payload = parseCreateComplaintPayload(body);
      const referenceCode = generateReferenceCode("CMP");

      const created = await repository.createComplaint({
        referenceCode,
        orderNumber: payload.orderNumber,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        category: payload.category,
        subject: payload.subject,
        description: payload.description,
        // Always forced server-side regardless of client input.
        status: "submitted",
        customerMessage: "Your complaint has been received and is queued for staff review.",
      });

      return {
        referenceCode: created.referenceCode || referenceCode,
        status: "submitted",
        message:
          "Save your reference code. Use your email address to verify and check private status updates.",
        createdAt: created.createdAt
          ? new Date(created.createdAt).toISOString()
          : nowFn().toISOString(),
      };
    },

    async submitReturnRequest(body) {
      const payload = parseCreateReturnPayload(body);
      const referenceCode = generateReferenceCode("RET");

      // Non-enumerating order match: matches ONLY if both orderNumber and email align.
      const matchedOrder =
        typeof repository.findOrderByNumberAndEmail === "function"
          ? await repository.findOrderByNumberAndEmail(payload.orderNumber, payload.email)
          : null;

      const eligibilityStatus = evaluateReturnEligibility(matchedOrder, nowFn());

      const customerMessage =
        eligibilityStatus === "outside_window"
          ? "Your request was logged for staff review, though the order appears past the standard 7-day return window from delivery."
          : eligibilityStatus === "within_window"
            ? "Your request was received within the 7-day delivery window and awaits staff inspection and approval."
            : "Your return request has been received and awaits order verification and staff review under our 7-day policy.";

      const created = await repository.createReturnRequest({
        referenceCode,
        orderNumber: payload.orderNumber,
        orderId: matchedOrder?._id || null,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        reason: payload.reason,
        resolutionPreference: payload.resolutionPreference,
        itemDetails: payload.itemDetails,
        description: payload.description,
        // Always forced server-side.
        status: "submitted",
        eligibilityStatus,
        customerMessage,
      });

      // Return non-enumerating confirmation (do not confirm whether the order existed).
      return {
        referenceCode: created.referenceCode || referenceCode,
        status: "submitted",
        message:
          "Save your RET reference code. Use your email address to verify and view eligibility and review updates.",
        createdAt: created.createdAt
          ? new Date(created.createdAt).toISOString()
          : nowFn().toISOString(),
      };
    },

    async requestSupportOtp(body) {
      const { scope, referenceCode, email } = parseOtpRequestPayload(body);

      const record =
        scope === "return"
          ? await repository.findReturnByRefAndEmail(referenceCode, email)
          : await repository.findComplaintByRefAndEmail(referenceCode, email);

      // Always return the same generic message to prevent email/reference enumeration.
      if (!record) {
        return { message: GENERIC_OTP_SENT_MESSAGE, expiresInMinutes: 10 };
      }

      const now = nowFn();
      const latest = await repository.findLatestOtp({ scope, referenceCode, email });
      if (latest && latest.createdAt) {
        const ageMs = now.getTime() - new Date(latest.createdAt).getTime();
        if (ageMs < OTP_COOLDOWN_MS && !latest.consumedAt) {
          return { message: GENERIC_OTP_SENT_MESSAGE, expiresInMinutes: 10 };
        }
      }

      const code = generateOtpCode();
      const codeHash = hashOtpCode({ code, referenceCode, email, scope }, tokenSecret);
      const expiresAt = new Date(now.getTime() + OTP_TTL_MS);

      await repository.replaceActiveOtp({
        scope,
        referenceCode,
        email,
        codeHash,
        expiresAt,
        maxAttempts: OTP_MAX_ATTEMPTS,
      });

      await mailer.sendSupportOtpEmail({
        to: email,
        referenceCode,
        scope,
        code,
      });

      // Never return the OTP code or email delivery internals to the caller.
      return { message: GENERIC_OTP_SENT_MESSAGE, expiresInMinutes: 10 };
    },

    async verifySupportOtp(body) {
      const { scope, referenceCode, email, code } = parseOtpVerifyPayload(body);
      const otpRecord = await repository.findLatestOtp({ scope, referenceCode, email });
      const now = nowFn();

      if (
        !otpRecord ||
        otpRecord.consumedAt ||
        !otpRecord.expiresAt ||
        new Date(otpRecord.expiresAt).getTime() <= now.getTime()
      ) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Verification code is invalid or expired. Request a new code and try again.",
        });
      }

      const maxAttempts = Number(otpRecord.maxAttempts || OTP_MAX_ATTEMPTS);
      if (Number(otpRecord.attempts || 0) >= maxAttempts) {
        throw new AppError({
          status: 429,
          code: ERROR_CODES.RATE_LIMITED,
          message: "Too many incorrect attempts. Please request a new verification code.",
        });
      }

      const candidateHash = hashOtpCode({ code, referenceCode, email, scope }, tokenSecret);
      const matches = safeEqualHex(candidateHash, otpRecord.codeHash);

      if (!matches) {
        await repository.incrementOtpAttempt(otpRecord._id || otpRecord.id);
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Verification code is invalid or expired. Request a new code and try again.",
        });
      }

      const consumed = await repository.consumeOtpAtomically(
        otpRecord._id || otpRecord.id,
        candidateHash,
      );
      if (!consumed) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Verification code has already been used. Request a new code.",
        });
      }

      const record =
        scope === "return"
          ? await repository.findReturnByRefAndEmail(referenceCode, email)
          : await repository.findComplaintByRefAndEmail(referenceCode, email);

      if (!record) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Support record was not found.",
        });
      }

      const accessToken = signSupportAccessToken(
        { scope, referenceCode, email, ttlSeconds: SUPPORT_TOKEN_TTL_SECONDS },
        tokenSecret,
      );

      return {
        accessToken,
        expiresInSeconds: SUPPORT_TOKEN_TTL_SECONDS,
        record:
          scope === "return"
            ? toPrivateReturnStatus(record)
            : toPrivateComplaintStatus(record),
      };
    },

    async getPrivateComplaint(rawRef, bearerToken) {
      const referenceCode = normalizeSupportReferenceCode(rawRef, "CMP");
      const claims = verifySupportAccessToken(
        bearerToken,
        { expectedScope: "complaint", expectedReferenceCode: referenceCode },
        tokenSecret,
      );
      if (!claims) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Verify your email with a one-time code to view this complaint.",
        });
      }

      const doc = await repository.findComplaintByRef(referenceCode);
      if (!doc || !safeEqualHex(claims.eh, hashEmail(doc.email, tokenSecret))) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Complaint record was not found.",
        });
      }

      return toPrivateComplaintStatus(doc);
    },

    async getPrivateReturn(rawRef, bearerToken) {
      const referenceCode = normalizeSupportReferenceCode(rawRef, "RET");
      const claims = verifySupportAccessToken(
        bearerToken,
        { expectedScope: "return", expectedReferenceCode: referenceCode },
        tokenSecret,
      );
      if (!claims) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Verify your email with a one-time code to view this return request.",
        });
      }

      const doc = await repository.findReturnByRef(referenceCode);
      if (!doc || !safeEqualHex(claims.eh, hashEmail(doc.email, tokenSecret))) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Return request was not found.",
        });
      }

      return toPrivateReturnStatus(doc);
    },
  };
}
