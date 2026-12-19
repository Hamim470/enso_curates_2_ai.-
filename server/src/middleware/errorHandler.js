import {
  AppError,
  ERROR_CODES,
  defaultCodeForStatus,
  mapValidationErrors,
  resolveStatusCode,
} from "../lib/errors.js";
import { sendError } from "../lib/response.js";

/**
 * Central Express error middleware. Always returns the API error envelope and
 * never leaks stack traces, database errors, credentials, or internal notes.
 *
 * @param {any} error
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} _next
 */
export function errorHandler(error, req, res, _next) {
  if (error instanceof AppError) {
    return sendError(req, res, {
      status: error.status,
      code: error.code,
      message: error.message,
      fields: error.fields,
      details: error.details,
    });
  }

  const status = resolveStatusCode(error);
  const fields = mapValidationErrors(error);

  if (status === 422 && fields) {
    return sendError(req, res, {
      status: 422,
      code: ERROR_CODES.VALIDATION_ERROR,
      message: "Please correct the highlighted fields.",
      fields,
    });
  }

  if (status === 409 && error?.code === 11000) {
    return sendError(req, res, {
      status: 409,
      code: ERROR_CODES.CONFLICT,
      message: "A record with the provided details already exists.",
    });
  }

  const code = defaultCodeForStatus(status);
  const message = status < 500
    ? "The request could not be processed."
    : "An unexpected server error occurred.";

  return sendError(req, res, { status, code, message });
}
