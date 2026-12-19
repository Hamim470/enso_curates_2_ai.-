import crypto from "node:crypto";

const DEFAULT_RUNTIME_SECRET = crypto.randomBytes(32);

export const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_MAX_ATTEMPTS = 5;
export const SUPPORT_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

function getSecretBuffer(explicitSecret) {
  const raw = explicitSecret || process.env.SUPPORT_TOKEN_SECRET || "";
  if (raw && raw.length >= 16) {
    return Buffer.from(raw, "utf8");
  }
  return DEFAULT_RUNTIME_SECRET;
}

export function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function generateReferenceCode(prefix) {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
}

export function hashEmail(email, secret) {
  return crypto
    .createHmac("sha256", getSecretBuffer(secret))
    .update(`email:${String(email || "").trim().toLowerCase()}`)
    .digest("hex");
}

export function hashOtpCode({ code, referenceCode, email, scope }, secret) {
  const normalized = [
    String(scope || "").trim().toLowerCase(),
    String(referenceCode || "").trim().toUpperCase(),
    String(email || "").trim().toLowerCase(),
    String(code || "").trim(),
  ].join("|");

  return crypto
    .createHmac("sha256", getSecretBuffer(secret))
    .update(`otp:${normalized}`)
    .digest("hex");
}

export function safeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b || a.length !== b.length) {
    return false;
  }
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length || bufA.length === 0) {
      return false;
    }
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

export function maskEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  const atIndex = clean.indexOf("@");
  if (atIndex <= 0) {
    return "***";
  }
  const local = clean.slice(0, atIndex);
  const domain = clean.slice(atIndex + 1);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}***@${domain}`;
}

/**
 * Signs a short-lived HMAC-SHA256 Bearer token scoped strictly to one
 * support record (scope + referenceCode + emailHash).
 */
export function signSupportAccessToken(
  { scope, referenceCode, email, ttlSeconds = SUPPORT_TOKEN_TTL_SECONDS },
  secret,
) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    scope: String(scope).toLowerCase(),
    ref: String(referenceCode).toUpperCase(),
    eh: hashEmail(email, secret),
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecretBuffer(secret))
    .update(`tok:${encodedPayload}`)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

/**
 * Verifies a Bearer support access token and returns its scoped claims or null.
 */
export function verifySupportAccessToken(token, { expectedScope, expectedReferenceCode }, secret) {
  if (typeof token !== "string" || !token) {
    return null;
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSecretBuffer(secret))
    .update(`tok:${encodedPayload}`)
    .digest("base64url");

  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  let claims;
  try {
    claims = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!claims || typeof claims.exp !== "number" || claims.exp <= nowSec) {
    return null;
  }
  if (expectedScope && claims.scope !== String(expectedScope).toLowerCase()) {
    return null;
  }
  if (expectedReferenceCode && claims.ref !== String(expectedReferenceCode).toUpperCase()) {
    return null;
  }
  if (typeof claims.eh !== "string" || !/^[a-f0-9]{64}$/.test(claims.eh)) {
    return null;
  }

  return claims;
}
