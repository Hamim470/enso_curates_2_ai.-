/**
 * Client-side JSDoc typedefs matching docs/API_CONTRACT.md and server/src/contracts/api.js.
 * Task: 1.F.11
 */

/**
 * @typedef {"REQUIRED" | "INVALID_FORMAT" | "TOO_SHORT" | "TOO_LONG" | "OUT_OF_RANGE" | "NOT_ALLOWED" | "FILE_TOO_LARGE" | "FILE_TYPE_NOT_ALLOWED"} FieldErrorCode
 */

/**
 * @typedef {"BAD_REQUEST" | "UNAUTHENTICATED" | "FORBIDDEN" | "NOT_FOUND" | "CONFLICT" | "VALIDATION_ERROR" | "RATE_LIMITED" | "INTERNAL_ERROR" | "SERVICE_UNAVAILABLE" | "NETWORK_ERROR"} ApiErrorCode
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
 * @template T
 * @typedef {ApiSuccess<T> | ApiFailure} ApiResponse
 */

/**
 * @typedef {{ label: string, labelBn: string, href: string, description?: string }} NavSubItem
 */

/**
 * @typedef {{ id: string, label: string, labelBn: string, href: string, children?: NavSubItem[] }} NavItem
 */
