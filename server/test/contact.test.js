import assert from "node:assert/strict";
import test from "node:test";
import { parseContactPayload } from "../src/lib/trustValidation.js";
import { createContactService, generateContactReference } from "../src/services/contactService.js";

test("generateContactReference matches MSG-YYYYMMDD-XXXXXX format", () => {
  const ref = generateContactReference(new Date("2026-12-19T00:00:00.000Z"));
  assert.match(ref, /^MSG-20261219-[A-F0-9]{6}$/);
});

test("parseContactPayload rejects invalid email, phone, and short message", () => {
  assert.throws(
    () =>
      parseContactPayload({
        name: "A",
        email: "not-an-email",
        phone: "99999",
        subject: "Hi",
        message: "Too short",
      }),
    (err) => err.status === 422 && err.fields.length === 5,
  );
});

test("contactService stores inquiry with status new and returns reference code", async () => {
  let saved = null;
  const service = createContactService({
    async createContactMessage(doc) {
      saved = doc;
      return { ...doc, createdAt: "2026-12-19T08:00:00.000Z" };
    },
  });

  const result = await service.submitMessage({
    name: "Mina Islam",
    email: "mina@example.com",
    phone: "01812345678",
    subject: "Sizing question",
    message: "Could you confirm the newborn swaddle dimensions before I order?",
  });

  assert.equal(result.status, "new");
  assert.match(result.referenceCode, /^MSG-\d{8}-[A-F0-9]{6}$/);
  assert.equal(saved.status, "new");
  assert.equal(saved.phone, "01812345678");
});
