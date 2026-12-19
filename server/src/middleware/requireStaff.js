import { hasPermission, toPublicStaffUser, verifyStaffAccessToken } from "../lib/adminAuth.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";

function extractBearer(req) {
  const header = req.headers?.authorization || "";
  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return "";
  }
  return header.slice("Bearer ".length).trim();
}

/**
 * Verifies the staff Bearer token AND confirms the staff account is still active in DB.
 */
export function createRequireStaffAuth(repository, { tokenSecret } = {}) {
  return async function requireStaffAuth(req, _res, next) {
    try {
      const token = extractBearer(req);
      const claims = verifyStaffAccessToken(token, tokenSecret);
      if (!claims) {
        next(
          new AppError({
            status: 401,
            code: ERROR_CODES.UNAUTHENTICATED,
            message: "Staff sign-in is required.",
          }),
        );
        return;
      }

      const staffDoc = await repository.findStaffById(claims.uid);
      if (!staffDoc || staffDoc.isActive === false) {
        next(
          new AppError({
            status: 401,
            code: ERROR_CODES.UNAUTHENTICATED,
            message: "Staff session is no longer active.",
          }),
        );
        return;
      }

      req.staff = toPublicStaffUser(staffDoc);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function requirePermission(permission) {
  return function checkPermission(req, _res, next) {
    if (!req.staff || !hasPermission(req.staff.role, permission)) {
      next(
        new AppError({
          status: 403,
          code: ERROR_CODES.FORBIDDEN,
          message: "You do not have permission to perform this action.",
        }),
      );
      return;
    }
    next();
  };
}
