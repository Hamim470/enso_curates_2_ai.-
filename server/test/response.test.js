import assert from "node:assert/strict";
import test from "node:test";
import {
  AppError,
  ERROR_CODES,
  FIELD_ERROR_CODES,
  mapValidationErrors,
  resolveStatusCode,
} from "../src/lib/errors.js";
import {
  buildPaginationMeta,
  sendCreated,
  sendError,
  sendSuccess,
  sendValidationError,
} from "../src/lib/response.js";
import { errorHandler } from "../src/middleware/errorHandler.js";
import { requestIdMiddleware } from "../src/middleware/requestId.js";

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("buildPaginationMeta clamps bounds safely", () => {
  assert.deepEqual(buildPaginationMeta({ page: 0, pageSize: 20, total: 42 }), {
    page: 1,
    pageSize: 20,
    total: 42,
    totalPages: 3,
  });
  assert.deepEqual(buildPaginationMeta({ page: 9, pageSize: 20, total: 42 }), {
    page: 3,
    pageSize: 20,
    total: 42,
    totalPages: 3,
  });
});

test("sendSuccess and sendCreated return API envelope", () => {
  const res = createMockRes();
  sendSuccess(res, { ok: true }, { meta: { pagination: buildPaginationMeta({ page: 1, pageSize: 10, total: 1 }) } });
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.deepEqual(res.body.data, { ok: true });
  assert.equal(res.body.meta.pagination.totalPages, 1);

  const createdRes = createMockRes();
  sendCreated(createdRes, { id: "item_1" });
  assert.equal(createdRes.statusCode, 201);
  assert.equal(createdRes.body.success, true);
  assert.deepEqual(createdRes.body.data, { id: "item_1" });
});

test("sendValidationError maps field errors with 422", () => {
  const req = { requestId: "req_123" };
  const res = createMockRes();
  sendValidationError(req, res, [
    { field: "email", code: FIELD_ERROR_CODES.INVALID_FORMAT, message: "Enter a valid email address." },
  ]);
  assert.equal(res.statusCode, 422);
  assert.deepEqual(res.body, {
    success: false,
    error: {
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted fields.",
      requestId: "req_123",
      fields: [
        { field: "email", code: "INVALID_FORMAT", message: "Enter a valid email address." },
      ],
    },
  });
});

test("mapValidationErrors maps Mongoose ValidationError safely", () => {
  const err = {
    name: "ValidationError",
    errors: {
      name: { kind: "required", message: "Name is required." },
      rating: { kind: "max", message: "Rating cannot exceed 5." },
    },
  };
  assert.equal(resolveStatusCode(err), 422);
  assert.deepEqual(mapValidationErrors(err), [
    { field: "name", code: "REQUIRED", message: "Name is required." },
    { field: "rating", code: "OUT_OF_RANGE", message: "Rating cannot exceed 5." },
  ]);
});

test("errorHandler handles AppError and hides unexpected error details", () => {
  const req = { requestId: "req_safe" };
  const res1 = createMockRes();
  errorHandler(
    new AppError({ status: 403, code: ERROR_CODES.FORBIDDEN, message: "Access denied." }),
    req,
    res1,
    () => {},
  );
  assert.equal(res1.statusCode, 403);
  assert.equal(res1.body.error.code, "FORBIDDEN");

  const res2 = createMockRes();
  errorHandler(new Error("database password leaked"), req, res2, () => {});
  assert.equal(res2.statusCode, 500);
  assert.equal(res2.body.error.message, "An unexpected server error occurred.");
  assert.equal("stack" in res2.body.error, false);
});

test("requestIdMiddleware preserves safe header and replaces unsafe header", () => {
  const res1 = createMockRes();
  const req1 = { get: () => "req_abc-123.ok", requestId: "" };
  requestIdMiddleware(req1, res1, () => {});
  assert.equal(req1.requestId, "req_abc-123.ok");
  assert.equal(res1.headers["x-request-id"], "req_abc-123.ok");

  const res2 = createMockRes();
  const req2 = { get: () => "bad id with spaces\r\n", requestId: "" };
  requestIdMiddleware(req2, res2, () => {});
  assert.match(req2.requestId, /^[0-9a-f-]{36}$/i);
  assert.equal(res2.headers["x-request-id"], req2.requestId);
});

test("sendError never drops requestId", () => {
  const res = createMockRes();
  sendError({ requestId: "req_err" }, res, {
    status: 429,
    code: ERROR_CODES.RATE_LIMITED,
    message: "Please wait before trying again.",
  });
  assert.equal(res.statusCode, 429);
  assert.equal(res.body.error.requestId, "req_err");
});
