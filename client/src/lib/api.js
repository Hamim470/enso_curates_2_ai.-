/**
 * Shared API fetch helper parsing the envelope defined in docs/API_CONTRACT.md.
 * Task: 1.F.9
 */

const DEFAULT_API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/+$/, "");

/**
 * Normalizes a non-envelope or network error into the standard ApiFailure shape.
 *
 * @param {string} code
 * @param {string} message
 * @param {string} [requestId]
 * @returns {import("./contracts").ApiFailure}
 */
function createClientFailure(code, message, requestId = "client-network") {
  return {
    success: false,
    error: {
      code,
      message,
      requestId,
    },
  };
}

/**
 * Calls the Enso Curates Express API and always resolves to a standard ApiResponse envelope.
 * Credentials are included so Better Auth httpOnly cookies work across the configured origin.
 *
 * @template T
 * @param {string} path - API path starting with "/", e.g. "/api/health".
 * @param {RequestInit & { baseUrl?: string, query?: Record<string, string | number | boolean | null | undefined> }} [options]
 * @returns {Promise<{ ok: boolean, status: number, requestId: string, body: import("./contracts").ApiResponse<T> }>}
 */
export async function apiFetch(path, options = {}) {
  const { baseUrl = DEFAULT_API_BASE_URL, query, headers, ...rest } = options;
  const url = new URL(path.startsWith("/") ? path : `/${path}`, baseUrl);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const finalHeaders = new Headers(headers || {});
  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;
  if (!isFormData && rest.body && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }
  if (!finalHeaders.has("Accept")) {
    finalHeaders.set("Accept", "application/json");
  }

  try {
    const response = await fetch(url.toString(), {
      credentials: "include",
      ...rest,
      headers: finalHeaders,
    });

    const headerRequestId = response.headers.get("x-request-id") || "unknown";
    let parsed = null;

    try {
      parsed = await response.json();
    } catch {
      return {
        ok: false,
        status: response.status,
        requestId: headerRequestId,
        body: createClientFailure(
          response.ok ? "BAD_REQUEST" : "INTERNAL_ERROR",
          "The server returned an unexpected response format.",
          headerRequestId,
        ),
      };
    }

    if (parsed && typeof parsed === "object" && typeof parsed.success === "boolean") {
      if (parsed.success === true) {
        return {
          ok: response.ok,
          status: response.status,
          requestId: headerRequestId,
          body: parsed,
        };
      }

      const errorRequestId = parsed.error?.requestId || headerRequestId;
      return {
        ok: false,
        status: response.status,
        requestId: errorRequestId,
        body: {
          success: false,
          error: {
            code: parsed.error?.code || "INTERNAL_ERROR",
            message: parsed.error?.message || "Something went wrong. Please try again.",
            fields: Array.isArray(parsed.error?.fields) ? parsed.error.fields : undefined,
            details: parsed.error?.details,
            requestId: errorRequestId,
          },
        },
      };
    }

    return {
      ok: false,
      status: response.status,
      requestId: headerRequestId,
      body: createClientFailure(
        "INTERNAL_ERROR",
        "The server returned an invalid response envelope.",
        headerRequestId,
      ),
    };
  } catch {
    return {
      ok: false,
      status: 0,
      requestId: "client-network",
      body: createClientFailure(
        "NETWORK_ERROR",
        "Could not reach the server. Check your connection and try again.",
      ),
    };
  }
}
