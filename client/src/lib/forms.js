/**
 * Form error helpers mapping API_CONTRACT error.fields entries to input names.
 * Task: 1.F.10
 */

/**
 * Converts an ApiFailure or fields array into a flat field-name -> message dictionary.
 *
 * @param {import("./contracts").ApiFailure | import("./contracts").ApiFieldError[] | null | undefined} input
 * @returns {Record<string, string>}
 */
export function mapFieldErrors(input) {
  /** @type {Record<string, string>} */
  const fieldMap = {};

  const fields = Array.isArray(input)
    ? input
    : input && input.success === false && Array.isArray(input.error?.fields)
      ? input.error.fields
      : [];

  for (const item of fields) {
    if (!item || typeof item.field !== "string" || !item.field) {
      continue;
    }
    if (!fieldMap[item.field]) {
      fieldMap[item.field] = typeof item.message === "string" && item.message
        ? item.message
        : "Please check this field.";
    }
  }

  return fieldMap;
}

/**
 * Returns accessibility props to bind an inline error message to an input control.
 *
 * @param {string} fieldName
 * @param {Record<string, string>} errors
 * @param {string} [helperId]
 * @returns {{ "aria-invalid": true | undefined, "aria-describedby": string | undefined }}
 */
export function getFieldAriaProps(fieldName, errors, helperId) {
  const hasError = Boolean(errors && errors[fieldName]);
  const describedBy = [helperId, hasError ? `${fieldName}-error` : null]
    .filter(Boolean)
    .join(" ");

  return {
    "aria-invalid": hasError ? true : undefined,
    "aria-describedby": describedBy || undefined,
  };
}
