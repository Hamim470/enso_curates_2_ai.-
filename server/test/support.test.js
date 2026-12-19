import assert from "node:assert/strict";
import test from "node:test";
import {
  generateReferenceCode,
  maskEmail,
  signSupportAccessToken,
  verifySupportAccessToken,
} from "../src/lib/supportSecurity.js";
import {
  evaluateReturnEligibility,
  parseCreateComplaintPayload,
  parseCreateReturnPayload,
  toPrivateComplaintStatus,
  toPrivateReturnStatus,
} from "../src/lib/supportValidation.js";
import { createSupportService } from "../src/services/supportService.js";

const TEST_SECRET = "test-support-secret-key-0123456789";

function createFakeSupportRepo() {
  const complaints = [];
  const returns = [];
  const orders = [];
  const otps = [];
  let seq = 1;

  return {
    complaints,
    returns,
    orders,
    otps,
    async createComplaint(data) {
      const doc = {
        _id: `cmp_${seq++}`,
        ...data,
        createdAt: new Date("2026-12-19T00:00:00.000Z"),
        updatedAt: new Date("2026-12-19T00:00:00.000Z"),
      };
      complaints.push(doc);
      return doc;
    },
    async findComplaintByRefAndEmail(referenceCode, email) {
      return (
        complaints.find((c) => c.referenceCode === referenceCode && c.email === email) || null
      );
    },
    async findComplaintByRef(referenceCode) {
      return complaints.find((c) => c.referenceCode === referenceCode) || null;
    },
    async findOrderByNumberAndEmail(orderNumber, email) {
      return (
        orders.find((o) => o.orderNumber === orderNumber && o.customer?.email === email) || null
      );
    },
    async createReturnRequest(data) {
      const doc = {
        _id: `ret_${seq++}`,
        ...data,
        createdAt: new Date("2026-12-19T00:00:00.000Z"),
        updatedAt: new Date("2026-12-19T00:00:00.000Z"),
      };
      returns.push(doc);
      return doc;
    },
    async findReturnByRefAndEmail(referenceCode, email) {
      return returns.find((r) => r.referenceCode === referenceCode && r.email === email) || null;
    },
    async findReturnByRef(referenceCode) {
      return returns.find((r) => r.referenceCode === referenceCode) || null;
    },
    async findLatestOtp({ scope, referenceCode, email }) {
      const matches = otps.filter(
        (o) => o.scope === scope && o.referenceCode === referenceCode && o.email === email,
      );
      return matches.length > 0 ? matches[matches.length - 1] : null;
    },
    async replaceActiveOtp(data) {
      for (const existing of otps) {
        if (
          existing.scope === data.scope &&
          existing.referenceCode === data.referenceCode &&
          existing.email === data.email &&
          !existing.consumedAt
        ) {
          existing.consumedAt = new Date();
        }
      }
      const doc = {
        _id: `otp_${seq++}`,
        ...data,
        attempts: 0,
        consumedAt: null,
        createdAt: new Date("2026-12-19T00:00:00.000Z"),
      };
      otps.push(doc);
      return doc;
    },
    async incrementOtpAttempt(id) {
      const target = otps.find((o) => o._id === id && !o.consumedAt);
      if (!target) return null;
      target.attempts += 1;
      return target;
    },
    async consumeOtpAtomically(id, expectedCodeHash) {
      const target = otps.find(
        (o) =>
          o._id === id &&
          o.codeHash === expectedCodeHash &&
          !o.consumedAt &&
          new Date(o.expiresAt).getTime() > new Date("2026-12-19T00:01:00.000Z").getTime(),
      );
      if (!target) return null;
      target.consumedAt = new Date("2026-12-19T00:01:00.000Z");
      return target;
    },
  };
}

test("generateReferenceCode creates non-guessable CMP and RET formats", () => {
  const cmp = generateReferenceCode("CMP");
  const ret = generateReferenceCode("RET");
  assert.match(cmp, /^CMP-\d{8}-[A-F0-9]{8}$/);
  assert.match(ret, /^RET-\d{8}-[A-F0-9]{8}$/);
  assert.equal(maskEmail("parent@example.com"), "pa***@example.com");
});

test("parseCreateComplaintPayload rejects invalid category, email, and short description", () => {
  assert.throws(
    () =>
      parseCreateComplaintPayload({
        name: "A",
        email: "bad-email",
        phone: "1234",
        orderNumber: "INVALID",
        category: "unsupported_cat",
        subject: "Hi",
        description: "Too short",
      }),
    (err) => {
      assert.equal(err.status, 422);
      const fields = new Set(err.fields.map((f) => f.field));
      assert.ok(fields.has("name"));
      assert.ok(fields.has("email"));
      assert.ok(fields.has("phone"));
      assert.ok(fields.has("orderNumber"));
      assert.ok(fields.has("category"));
      assert.ok(fields.has("subject"));
      assert.ok(fields.has("description"));
      return true;
    },
  );
});

test("parseCreateReturnPayload enforces valid order number, reason, and resolution", () => {
  assert.throws(
    () =>
      parseCreateReturnPayload({
        orderNumber: "BAD-REF",
        name: "Parent User",
        email: "parent@example.com",
        reason: "changed_mind",
        resolutionPreference: "crypto",
        itemDetails: "Swaddle",
        description: "Please process my return request promptly.",
      }),
    (err) => {
      assert.equal(err.status, 422);
      const fields = new Set(err.fields.map((f) => f.field));
      assert.ok(fields.has("orderNumber"));
      assert.ok(fields.has("reason"));
      assert.ok(fields.has("resolutionPreference"));
      return true;
    },
  );
});

test("evaluateReturnEligibility strictly enforces 7-day window from delivery", () => {
  const now = new Date("2026-12-19T12:00:00.000Z");
  assert.equal(evaluateReturnEligibility(null, now), "pending_verification");
  assert.equal(
    evaluateReturnEligibility({ status: "Confirmed", updatedAt: "2026-12-18T12:00:00.000Z" }, now),
    "pending_verification",
  );
  assert.equal(
    evaluateReturnEligibility({ status: "Delivered", updatedAt: "2026-12-15T12:00:00.000Z" }, now),
    "within_window",
  );
  assert.equal(
    evaluateReturnEligibility({ status: "Delivered", updatedAt: "2026-12-10T11:59:59.000Z" }, now),
    "outside_window",
  );
});

test("supportService strips tampered fields on complaint & return creation and stays non-enumerating", async () => {
  const repo = createFakeSupportRepo();
  repo.orders.push({
    _id: "ord_1",
    orderNumber: "EC-20261215-ABCDEF",
    status: "Delivered",
    updatedAt: new Date("2026-12-16T00:00:00.000Z"),
    customer: { email: "buyer@example.com" },
  });

  const service = createSupportService(repo, {
    tokenSecret: TEST_SECRET,
    now: () => new Date("2026-12-19T00:00:00.000Z"),
    mailer: { async sendSupportOtpEmail() { return { delivered: true }; } },
  });

  const cmp = await service.submitComplaint({
    name: "Fatima Rahman",
    email: "fatima@example.com",
    category: "damaged_delivery",
    subject: "Damaged outer box",
    description: "The outer parcel arrived torn and one corner of the kit box was pressed in.",
    status: "resolved",
    internalNotes: "injected",
  });

  assert.equal(cmp.status, "submitted");
  assert.equal(repo.complaints[0].status, "submitted");
  assert.equal(repo.complaints[0].internalNotes, undefined);

  const matchedRet = await service.submitReturnRequest({
    orderNumber: "EC-20261215-ABCDEF",
    name: "Buyer",
    email: "buyer@example.com",
    reason: "damaged",
    resolutionPreference: "exchange",
    itemDetails: "Organic Muslin Swaddle Set",
    description: "One corner seam was damaged on arrival, requesting an exchange please.",
    status: "approved",
    eligibilityStatus: "within_window",
    approvedRefundBdt: 99999,
  });

  assert.equal(matchedRet.status, "submitted");
  assert.equal(repo.returns[0].eligibilityStatus, "within_window");
  assert.equal(repo.returns[0].approvedRefundBdt, undefined);

  const unmatchedRet = await service.submitReturnRequest({
    orderNumber: "EC-20261201-111111",
    name: "Other Buyer",
    email: "other@example.com",
    reason: "size_issue",
    resolutionPreference: "refund",
    itemDetails: "Knit Cardigan",
    description: "Size runs slightly small for my toddler, requesting review.",
  });

  // Response shape must be identical (non-enumerating)
  assert.equal(unmatchedRet.status, "submitted");
  assert.equal(unmatchedRet.message, matchedRet.message);
  assert.equal(repo.returns[1].eligibilityStatus, "pending_verification");
});

test("Email OTP flow prevents enumeration, stores only hash, consumes single-use, and scopes access tokens", async () => {
  const repo = createFakeSupportRepo();
  const sentEmails = [];
  const service = createSupportService(repo, {
    tokenSecret: TEST_SECRET,
    now: () => new Date("2026-12-19T00:00:00.000Z"),
    mailer: {
      async sendSupportOtpEmail(payload) {
        sentEmails.push(payload);
        return { delivered: true };
      },
    },
  });

  const cmp = await service.submitComplaint({
    name: "Karim Ahmed",
    email: "karim@example.com",
    category: "delivery_delay",
    subject: "Delayed courier handoff",
    description: "Order has remained in transit beyond the expected Dhaka delivery window.",
  });
  repo.complaints[0].internalNotes = "SECRET STAFF NOTE";

  // Non-matching email returns identical generic message and sends no email
  const missingResp = await service.requestSupportOtp({
    scope: "complaint",
    referenceCode: cmp.referenceCode,
    email: "wrong@example.com",
  });
  assert.equal(sentEmails.length, 0);

  // Matching request sends 6-digit OTP and stores only hash
  const okResp = await service.requestSupportOtp({
    scope: "complaint",
    referenceCode: cmp.referenceCode,
    email: "karim@example.com",
  });
  assert.equal(okResp.message, missingResp.message);
  assert.equal(sentEmails.length, 1);
  assert.match(sentEmails[0].code, /^\d{6}$/);
  assert.notEqual(repo.otps[0].codeHash, sentEmails[0].code);
  assert.equal(okResp.code, undefined);

  // Wrong code increments attempts and rejects with 401
  await assert.rejects(
    () =>
      service.verifySupportOtp({
        scope: "complaint",
        referenceCode: cmp.referenceCode,
        email: "karim@example.com",
        code: "000000",
      }),
    (err) => err.status === 401,
  );
  assert.equal(repo.otps[0].attempts, 1);

  // Valid code returns scoped Bearer token and safe private record
  const verified = await service.verifySupportOtp({
    scope: "complaint",
    referenceCode: cmp.referenceCode,
    email: "karim@example.com",
    code: sentEmails[0].code,
  });
  assert.ok(verified.accessToken);
  assert.equal(verified.record.maskedEmail, "ka***@example.com");
  assert.equal(verified.record.internalNotes, undefined);
  assert.equal(verified.record.email, undefined);

  // Reusing consumed OTP must fail
  await assert.rejects(
    () =>
      service.verifySupportOtp({
        scope: "complaint",
        referenceCode: cmp.referenceCode,
        email: "karim@example.com",
        code: sentEmails[0].code,
      }),
    (err) => err.status === 401,
  );

  // Protected lookup works with valid scoped token
  const fetched = await service.getPrivateComplaint(cmp.referenceCode, verified.accessToken);
  assert.equal(fetched.referenceCode, cmp.referenceCode);
  assert.equal(fetched.internalNotes, undefined);

  // Wrong scope or missing token must be rejected
  await assert.rejects(
    () => service.getPrivateComplaint(cmp.referenceCode, ""),
    (err) => err.status === 401,
  );
  await assert.rejects(
    () => service.getPrivateReturn(cmp.referenceCode.replace("CMP-", "RET-"), verified.accessToken),
    (err) => err.status === 401,
  );
});

test("verifySupportAccessToken enforces scope, reference, and expiration", () => {
  const token = signSupportAccessToken(
    { scope: "return", referenceCode: "RET-20261219-AABBCCDD", email: "user@example.com", ttlSeconds: 60 },
    TEST_SECRET,
  );
  assert.ok(
    verifySupportAccessToken(
      token,
      { expectedScope: "return", expectedReferenceCode: "RET-20261219-AABBCCDD" },
      TEST_SECRET,
    ),
  );
  assert.equal(
    verifySupportAccessToken(
      token,
      { expectedScope: "complaint", expectedReferenceCode: "RET-20261219-AABBCCDD" },
      TEST_SECRET,
    ),
    null,
  );
  assert.equal(
    verifySupportAccessToken(
      token,
      { expectedScope: "return", expectedReferenceCode: "RET-20261219-OTHER111" },
      TEST_SECRET,
    ),
    null,
  );
});

test("private DTO mappers strip internal notes and approved refund amounts", () => {
  const cmpDto = toPrivateComplaintStatus({
    referenceCode: "CMP-20261219-1234ABCD",
    category: "other",
    subject: "Help needed",
    status: "under_review",
    email: "alice@example.com",
    internalNotes: "do not expose",
  });
  assert.equal(cmpDto.maskedEmail, "al***@example.com");
  assert.equal("internalNotes" in cmpDto, false);
  assert.equal("email" in cmpDto, false);

  const retDto = toPrivateReturnStatus({
    referenceCode: "RET-20261219-1234ABCD",
    orderNumber: "EC-20261215-ABCDEF",
    reason: "defective",
    resolutionPreference: "refund",
    itemDetails: "Rattle",
    status: "under_review",
    eligibilityStatus: "within_window",
    email: "bob@example.com",
    approvedRefundBdt: 1180,
    internalNotes: "staff only",
  });
  assert.equal(retDto.maskedEmail, "bo***@example.com");
  assert.equal("internalNotes" in retDto, false);
  assert.equal("approvedRefundBdt" in retDto, false);
  assert.equal("email" in retDto, false);
});
