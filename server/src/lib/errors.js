/**
 * Standard API error codes and validation error mapper matching docs/API_CONTRACT.md.
 */

export const ERROR_CODES = Object.freeze({
  BAD_REQUEST: "BAD_REQUEST",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  VALIDATION_ERROR: "VALIDATION_ERROR",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
});

export const FIELD_ERROR_CODES = Object.freeze({
  REQUIRED: "REQUIRED",
  INVALID_FORMAT: "INVALID_FORMAT",
  TOO_SHORT: "TOO_SHORT",
  TOO_LONG: "TOO_LONG",
  OUT_OF_RANGE: "OUT_OF_RANGE",
  NOT_ALLOWED: "NOT_ALLOWED",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  FILE_TYPE_NOT_ALLOWED: "FILE_TYPE_NOT_ALLOWED",
});

export class AppError extends Error {
  /**
   * @param {object} options
   * @param {number} options.status
   * @param {import("../contracts/api.js").ApiErrorCode} options.code
   * @param {string} options.message
   * @param {import("../contracts/api.js").ApiFieldError[]} [options.fields]
   * @param {unknown} [options.details]
   */
  constructor({ status, code, message, fields, details }) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.fields = fields;
    this.details = details;
  }
}

/**
 * Maps Mongoose ValidationError, CastError, duplicate key errors, or AppError field lists
 * into the standard API field-error shape without exposing internal stack or schema details.
 *
 * @param {any} error
 * @returns {import("../contracts/api.js").ApiFieldError[] | null}
 */
export function mapValidationErrors(error) {
  if (!error || typeof error !== "object") {
    return null;
  }

  if (Array.isArray(error.fields) && error.fields.length > 0) {
    return error.fields.map((item) => ({
      field: String(item.field || "form"),
      code: String(item.code || FIELD_ERROR_CODES.INVALID_FORMAT),
      message: String(item.message || "Enter a valid value."),
    }));
  }

  if (error.name === "ValidationError" && error.errors && typeof error.errors === "object") {
    return Object.entries(error.errors).map(([field, detail]) => {
      const kind = detail?.kind;
      let code = FIELD_ERROR_CODES.INVALID_FORMAT;
      if (kind === "required") {
        code = FIELD_ERROR_CODES.REQUIRED;
      } else if (kind === "minlength") {
        code = FIELD_ERROR_CODES.TOO_SHORT;
      } else if (kind === "maxlength") {
        code = FIELD_ERROR_CODES.TOO_LONG;
      } else if (kind === "min" || kind === "max") {
        code = FIELD_ERROR_CODES.OUT_OF_RANGE;
      } else if (kind === "enum") {
        code = FIELD_ERROR_CODES.NOT_ALLOWED;
      }

      return {
        field,
        code,
        message: typeof detail?.message === "string" ? detail.message : "Enter a valid value.",
      };
    });
  }

  if (error.name === "CastError" && typeof error.path === "string") {
    return [
      {
        field: error.path,
        code: FIELD_ERROR_CODES.INVALID_FORMAT,
        message: "Enter a valid value.",
      },
    ];
  }

  return null;
}

/**
 * Resolves a safe HTTP status code from a known error object.
 *
 * @param {any} error
 * @returns {number}
 */
export function resolveStatusCode(error) {
  if (error?.name === "ValidationError") {
    return 422;
  }
  if (error?.name === "CastError") {
    return 400;
  }
  if (error?.code === 11000) {
    return 409;
  }
  const candidate = Number(error?.status ?? error?.statusCode);
  if (Number.isInteger(candidate) && candidate >= 400 && candidate < 600) {
    return candidate;
  }
  return 500;
}

/**
 * Maps an HTTP status code to a stable public API error code.
 *
 * @param {number} status
 * @returns {import("../contracts/api.js").ApiErrorCode}
 */
export function defaultCodeForStatus(status) {
  switch (status) {
    case 401:
      return ERROR_CODES.UNAUTHENTICATED;
    case 403:
      return ERROR_CODES.FORBIDDEN;
    case 404:
      return ERROR_CODES.NOT_FOUND;
    case 409:
      return ERROR_CODES.CONFLICT;
    case 422:
      return ERROR_CODES.VALIDATION_ERROR;
    case 429:
      return ERROR_CODES.RATE_LIMITED;
    case 503:
      return ERROR_CODES.SERVICE_UNAVAILABLE;
    default:
      return status >= 400 && status < 500
        ? ERROR_CODES.BAD_REQUEST
        : ERROR_CODES.INTERNAL_ERROR;
  }
}
