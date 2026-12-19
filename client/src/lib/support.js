import { apiFetch } from "./api";

export const COMPLAINT_CATEGORY_OPTIONS = [
  { value: "product_quality", label: "Product quality" },
  { value: "wrong_item", label: "Wrong item received" },
  { value: "damaged_delivery", label: "Damaged during delivery" },
  { value: "delivery_delay", label: "Delivery delay" },
  { value: "billing_inquiry", label: "Billing / COD inquiry" },
  { value: "other", label: "Other issue" },
];

export const RETURN_REASON_OPTIONS = [
  { value: "damaged", label: "Damaged on arrival" },
  { value: "defective", label: "Defective item" },
  { value: "wrong_item", label: "Wrong item delivered" },
  { value: "size_issue", label: "Size / fit issue" },
  { value: "not_as_described", label: "Not as described" },
  { value: "other", label: "Other reason" },
];

export const RETURN_RESOLUTION_OPTIONS = [
  { value: "refund", label: "Refund" },
  { value: "exchange", label: "Exchange" },
  { value: "store_credit", label: "Store credit" },
];

export function submitComplaint(payload) {
  return apiFetch("/api/complaints", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchReturnPolicy() {
  return apiFetch("/api/returns/policy");
}

export function submitReturnRequest(payload) {
  return apiFetch("/api/returns", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function requestSupportOtp(payload) {
  return apiFetch("/api/support-otp/request", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function verifySupportOtp(payload) {
  return apiFetch("/api/support-otp/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPrivateComplaint(referenceCode, accessToken) {
  return apiFetch(`/api/complaints/${encodeURIComponent(referenceCode)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}

export function fetchPrivateReturn(referenceCode, accessToken) {
  return apiFetch(`/api/returns/${encodeURIComponent(referenceCode)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
