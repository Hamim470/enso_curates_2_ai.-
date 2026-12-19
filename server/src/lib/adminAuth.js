import crypto from "node:crypto";
import { ROLE_PERMISSIONS } from "../contracts/admin.js";

const DEFAULT_RUNTIME_SECRET = crypto.randomBytes(32);

export const STAFF_TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 hours
const SCRYPT_KEYLEN = 64;

function getSecretBuffer(explicitSecret) {
  const raw = explicitSecret || process.env.STAFF_TOKEN_SECRET || "";
  if (raw && raw.length >= 16) {
    return Buffer.from(raw, "utf8");
  }
  return DEFAULT_RUNTIME_SECRET;
}

function scryptAsync(password, saltHex) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, SCRYPT_KEYLEN, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(plainPassword) {
  const saltHex = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(String(plainPassword), saltHex);
  return `scrypt$${saltHex}$${derived.toString("hex")}`;
}

export async function verifyPassword(plainPassword, storedHash) {
  if (typeof storedHash !== "string" || !storedHash.startsWith("scrypt$")) {
    return false;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }
  const [, saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex) {
    return false;
  }
  try {
    const derived = await scryptAsync(String(plainPassword), saltHex);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length || derived.length === 0) {
      return false;
    }
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function getEnvBootstrapPasscode() {
  return String(process.env.ADMIN_BOOTSTRAP_PASSCODE || "").trim();
}

export function verifyBootstrapPasscode(candidate, envPasscode = getEnvBootstrapPasscode()) {
  if (!envPasscode) {
    return true;
  }
  const provided = String(candidate || "").trim();
  if (!provided) {
    return false;
  }
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(envPasscode, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] ? [...ROLE_PERMISSIONS[role]] : [];
}

export function hasPermission(role, permission) {
  const list = ROLE_PERMISSIONS[role];
  return Array.isArray(list) && list.includes(permission);
}

export function signStaffAccessToken(
  { id, email, role, ttlSeconds = STAFF_TOKEN_TTL_SECONDS },
  secret,
) {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    uid: String(id),
    email: String(email).toLowerCase(),
    role: String(role),
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecretBuffer(secret))
    .update(`staff:${encodedPayload}`)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyStaffAccessToken(token, secret) {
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
    .update(`staff:${encodedPayload}`)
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
  if (typeof claims.uid !== "string" || !claims.uid || !ROLE_PERMISSIONS[claims.role]) {
    return null;
  }
  return claims;
}

/**
 * Strips passwordHash and shapes a safe staff account DTO.
 * @returns {import("../contracts/admin.js").PublicStaffUser}
 */
export function toPublicStaffUser(doc) {
  return {
    id: String(doc._id || doc.id || ""),
    name: String(doc.name || ""),
    email: String(doc.email || ""),
    role: doc.role,
    permissions: getPermissionsForRole(doc.role),
    isActive: doc.isActive !== false,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt).toISOString() : null,
  };
}
