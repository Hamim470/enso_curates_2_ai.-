import { ERROR_CODES } from "./errors.js";

/**
 * Computes consistent pagination metadata matching docs/API_CONTRACT.md.
 *
 * @param {{ page: number, pageSize: number, total: number }} input
 * @returns {import("../contracts/api.js").Pagination}
 */
export function buildPaginationMeta({ page, pageSize, total }) {
  const safePageSize = Math.max(1, Math.floor(Number(pageSize) || 20));
  const safeTotal = Math.max(0, Math.floor(Number(total) || 0));
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePageSize));
  const safePage = Math.min(totalPages, Math.max(1, Math.floor(Number(page) || 1)));

  return {
    page: safePage,
    pageSize: safePageSize,
    total: safeTotal,
    totalPages,
  };
}

/**
 * Sends a standard HTTP success envelope. Never returns empty 204 responses.
 *
 * @template T
 * @param {import("express").Response} res
 * @param {T | null} data
 * @param {{ status?: number, meta?: import("../contracts/api.js").ApiMeta }} [options]
 */
export function sendSuccess(res, data, options = {}) {
  const status = options.status ?? 200;
  /** @type {import("../contracts/api.js").ApiSuccess<T>} */
  const payload = {
    success: true,
    data: data === undefined ? null : data,
  };

  if (options.meta) {
    payload.meta = options.meta;
  }

  return res.status(status).json(payload);
}

/**
 * Sends a standard HTTP 201 Created envelope.
 *
 * @template T
 * @param {import("express").Response} res
 * @param {T} data
 * @param {import("../contracts/api.js").ApiMeta} [meta]
 */
export function sendCreated(res, data, meta) {
  return sendSuccess(res, data, { status: 201, meta });
}

/**
 * Sends a standard API failure envelope with stable code and requestId.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {{ status: number, code: import("../contracts/api.js").ApiErrorCode | string, message: string, fields?: import("../contracts/api.js").ApiFieldError[], details?: unknown }} options
 */
export function sendError(req, res, { status, code, message, fields, details }) {
  /** @type {import("../contracts/api.js").ApiErrorBody} */
  const errorBody = {
    code,
    message,
    requestId: req.requestId || "unknown",
  };

  if (Array.isArray(fields) && fields.length > 0) {
    errorBody.fields = fields;
  }

  if (details !== undefined) {
    errorBody.details = details;
  }

  return res.status(status).json({
    success: false,
    error: errorBody,
  });
}

/**
 * Sends a standard HTTP 422 VALIDATION_ERROR envelope with field-level details.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("../contracts/api.js").ApiFieldError[]} fields
 * @param {string} [message]
 */
export function sendValidationError(
  req,
  res,
  fields,
  message = "Please correct the highlighted fields.",
) {
  return sendError(req, res, {
    status: 422,
    code: ERROR_CODES.VALIDATION_ERROR,
    message,
    fields,
  });
}
