/**
 * Shared API response contracts matching docs/API_CONTRACT.md.
 * Language: JavaScript ES6+ with JSDoc typedefs (no TypeScript).
 */

/**
 * @typedef {"REQUIRED" | "INVALID_FORMAT" | "TOO_SHORT" | "TOO_LONG" | "OUT_OF_RANGE" | "NOT_ALLOWED" | "FILE_TOO_LARGE" | "FILE_TYPE_NOT_ALLOWED"} FieldErrorCode
 */

/**
 * @typedef {"BAD_REQUEST" | "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "VALIDATION_ERROR" | "RATE_LIMITED" | "INTERNAL_ERROR" | "SERVICE_UNAVAILABLE"} ApiErrorCode
 */

/**
 * @typedef {{ page: number, pageSize: number, total: number, totalPages: number }} Pagination
 */

/**
 * @typedef {{ pagination?: Pagination }} ApiMeta
 */

/**
 * @template T
 * @typedef {{ success: true, data: T | null, meta?: ApiMeta }} ApiSuccess
 */

/**
 * @typedef {{ field: string, code: FieldErrorCode | string, message: string }} ApiFieldError
 */

/**
 * @typedef {{ code: ApiErrorCode | string, message: string, details?: unknown, fields?: ApiFieldError[], requestId: string }} ApiErrorBody
 */

/**
 * @typedef {{ success: false, error: ApiErrorBody }} ApiFailure
 */

/**
 * @typedef {{ label: string, href: string, description?: string }} NavSubItem
 */

/**
 * @typedef {{ id: string, label: string, href: string, children?: NavSubItem[] }} NavItem
 */
