import crypto from "node:crypto";
import { parseContactPayload } from "../lib/trustValidation.js";

export function generateContactReference(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MSG-${y}${m}${d}-${suffix}`;
}

export function createContactService(repository) {
  return {
    async submitMessage(rawPayload) {
      const input = parseContactPayload(rawPayload);
      const now = new Date();
      const referenceCode = generateContactReference(now);

      const saved = await repository.createContactMessage({
        referenceCode,
        name: input.name,
        email: input.email,
        phone: input.phone,
        subject: input.subject,
        message: input.message,
        status: "new",
      });

      return {
        referenceCode: String(saved.referenceCode || referenceCode),
        status: "new",
        message: "Thanks for reaching out. Our team has saved your inquiry and will reply via email.",
        createdAt: saved.createdAt ? new Date(saved.createdAt).toISOString() : now.toISOString(),
      };
    },
  };
}
