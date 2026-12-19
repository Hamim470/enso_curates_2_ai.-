import { STAFF_PERMISSIONS } from "../contracts/admin.js";
import {
  getEnvBootstrapPasscode,
  hashPassword,
  hasPermission,
  signStaffAccessToken,
  STAFF_TOKEN_TTL_SECONDS,
  toPublicStaffUser,
  verifyBootstrapPasscode,
  verifyPassword,
} from "../lib/adminAuth.js";
import {
  parseAdminCategoryPayload,
  parseAdminProductListQuery,
  parseAdminProductPayload,
  parseCreateStaffPayload,
  parseLoginPayload,
  parseSetupPayload,
  parseUpdateStaffPayload,
  toAdminProduct,
} from "../lib/adminValidation.js";
import { AppError, ERROR_CODES, FIELD_ERROR_CODES } from "../lib/errors.js";
import { buildPaginationMeta } from "../lib/response.js";

/**
 * Creates Slice 12 (Staff Auth & RBAC) and Slice 13 (Admin Overview & Catalog Management) service.
 *
 * @param {object} repository
 * @param {{ tokenSecret?: string, envBootstrapPasscode?: string, now?: () => Date }} [options]
 */
export function createAdminService(repository, options = {}) {
  const tokenSecret = options.tokenSecret;
  const nowFn = options.now || (() => new Date());

  function resolveEnvPasscode() {
    return options.envBootstrapPasscode !== undefined
      ? String(options.envBootstrapPasscode).trim()
      : getEnvBootstrapPasscode();
  }

  function assertPublishPermission(actor, targetStatus, sourceAuthorized) {
    if (targetStatus !== "published") {
      return;
    }
    if (!hasPermission(actor.role, STAFF_PERMISSIONS.CATALOG_PUBLISH)) {
      throw new AppError({
        status: 403,
        code: ERROR_CODES.FORBIDDEN,
        message: "Only an admin or owner can publish products. Save as draft for approval.",
      });
    }
    if (sourceAuthorized !== true) {
      throw new AppError({
        status: 422,
        code: ERROR_CODES.VALIDATION_ERROR,
        message: "Confirm verified catalog source authorization before publishing.",
        fields: [
          {
            field: "sourceAuthorized",
            code: FIELD_ERROR_CODES.REQUIRED,
            message: "Source authorization must be confirmed before publishing.",
          },
        ],
      });
    }
  }

  return {
    async getAuthStatus() {
      const count = await repository.countStaffUsers();
      const envPasscodeConfigured = Boolean(resolveEnvPasscode());
      return {
        needsSetup: count === 0,
        envPasscodeConfigured,
      };
    },

    async setupInitialOwner(body) {
      const input = parseSetupPayload(body);
      const count = await repository.countStaffUsers();
      if (count > 0) {
        throw new AppError({
          status: 409,
          code: ERROR_CODES.CONFLICT,
          message: "Initial owner setup is already completed and locked.",
        });
      }

      const envPasscode = resolveEnvPasscode();
      if (envPasscode && !verifyBootstrapPasscode(input.bootstrapPasscode, envPasscode)) {
        throw new AppError({
          status: 403,
          code: ERROR_CODES.FORBIDDEN,
          message: "Invalid bootstrap passcode.",
        });
      }

      const passwordHash = await hashPassword(input.password);
      const created = await repository.createStaffUser({
        name: input.name,
        email: input.email,
        passwordHash,
        role: "owner",
        isActive: true,
        lastLoginAt: nowFn(),
      });

      const staff = toPublicStaffUser(created);
      const accessToken = signStaffAccessToken(
        { id: staff.id, email: staff.email, role: staff.role, ttlSeconds: STAFF_TOKEN_TTL_SECONDS },
        tokenSecret,
      );
      return {
        accessToken,
        expiresInSeconds: STAFF_TOKEN_TTL_SECONDS,
        staff,
      };
    },

    async loginStaff(body) {
      const input = parseLoginPayload(body);
      const doc = await repository.findStaffByEmailWithPassword(input.email);

      // Always return identical generic 401 message for unknown email, inactive account, or bad password.
      if (!doc || doc.isActive === false) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Invalid email or password.",
        });
      }

      const valid = await verifyPassword(input.password, doc.passwordHash);
      if (!valid) {
        throw new AppError({
          status: 401,
          code: ERROR_CODES.UNAUTHENTICATED,
          message: "Invalid email or password.",
        });
      }

      const now = nowFn();
      if (typeof repository.touchLastLogin === "function") {
        await repository.touchLastLogin(doc._id || doc.id, now);
      }

      const staff = toPublicStaffUser({ ...doc, lastLoginAt: now });
      const accessToken = signStaffAccessToken(
        { id: staff.id, email: staff.email, role: staff.role, ttlSeconds: STAFF_TOKEN_TTL_SECONDS },
        tokenSecret,
      );
      return {
        accessToken,
        expiresInSeconds: STAFF_TOKEN_TTL_SECONDS,
        staff,
      };
    },

    async listStaff() {
      const docs = await repository.listStaffUsers();
      return docs.map(toPublicStaffUser);
    },

    async createStaffAccount(body) {
      const input = parseCreateStaffPayload(body);
      const existing = await repository.findStaffByEmailWithPassword(input.email);
      if (existing) {
        throw new AppError({
          status: 409,
          code: ERROR_CODES.CONFLICT,
          message: "A staff account with that email already exists.",
        });
      }

      const passwordHash = await hashPassword(input.password);
      const created = await repository.createStaffUser({
        name: input.name,
        email: input.email,
        passwordHash,
        role: input.role,
        isActive: true,
      });
      return toPublicStaffUser(created);
    },

    async updateStaffAccount(id, body, actor) {
      const updates = parseUpdateStaffPayload(body);
      if (String(id) === String(actor.id) && updates.isActive === false) {
        throw new AppError({
          status: 422,
          code: ERROR_CODES.VALIDATION_ERROR,
          message: "You cannot deactivate your own active owner account.",
        });
      }

      const updated = await repository.updateStaffById(id, updates);
      if (!updated) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Staff account not found.",
        });
      }
      return toPublicStaffUser(updated);
    },

    async getOverview() {
      return repository.getOverviewCounts();
    },

    async listProducts(rawQuery) {
      const query = parseAdminProductListQuery(rawQuery);
      const { items, total } = await repository.listAdminProducts({
        q: query.q,
        status: query.status,
        skip: query.skip,
        pageSize: query.pageSize,
      });
      return {
        items: items.map(toAdminProduct),
        pagination: buildPaginationMeta({
          page: query.page,
          pageSize: query.pageSize,
          total,
        }),
      };
    },

    async createProduct(body, actor) {
      const data = parseAdminProductPayload(body, { isPartial: false });
      assertPublishPermission(actor, data.status, data.sourceAuthorized);

      const existingSlug = await repository.findProductBySlug(data.slug);
      if (existingSlug) {
        throw new AppError({
          status: 409,
          code: ERROR_CODES.CONFLICT,
          message: "A product with this slug already exists.",
        });
      }

      const now = nowFn();
      const record = {
        ...data,
        currency: "BDT",
        isDemo: false,
        approvedByAdminId: data.status === "published" ? String(actor.id) : null,
        approvedAt: data.status === "published" ? now : null,
        publishedAt: data.status === "published" ? now : null,
      };
      const created = await repository.createProduct(record);
      return toAdminProduct(created);
    },

    async updateProduct(id, body, actor) {
      const existing = await repository.findProductById(id);
      if (!existing) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Product not found.",
        });
      }

      const patch = parseAdminProductPayload(body, { isPartial: true });
      const nextStatus = patch.status !== undefined ? patch.status : existing.status;
      const nextAuthorized =
        patch.sourceAuthorized !== undefined ? patch.sourceAuthorized : existing.sourceAuthorized;

      assertPublishPermission(actor, nextStatus, nextAuthorized);

      if (patch.slug && patch.slug !== existing.slug) {
        const collision = await repository.findProductBySlug(patch.slug);
        if (collision) {
          throw new AppError({
            status: 409,
            code: ERROR_CODES.CONFLICT,
            message: "Another product already uses that slug.",
          });
        }
      }

      const now = nowFn();
      const updates = { ...patch };
      if (nextStatus === "published" && existing.status !== "published") {
        updates.approvedByAdminId = String(actor.id);
        updates.approvedAt = now;
        updates.publishedAt = existing.publishedAt || now;
      }

      const updated = await repository.updateProductById(id, updates);
      return toAdminProduct(updated);
    },

    async archiveProduct(id) {
      const existing = await repository.findProductById(id);
      if (!existing) {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "Product not found.",
        });
      }
      const updated = await repository.updateProductById(id, {
        status: "archived",
        isAvailable: false,
      });
      return toAdminProduct(updated);
    },

    async listCategories() {
      const docs = await repository.listCategories();
      return docs.map((doc) => ({
        id: String(doc._id || doc.id || ""),
        slug: String(doc.slug || ""),
        name: String(doc.name || ""),
        nameBn: doc.nameBn ? String(doc.nameBn) : "",
        description: doc.description ? String(doc.description) : "",
        status: doc.status || "published",
      }));
    },

    async createCategory(body) {
      const data = parseAdminCategoryPayload(body);
      const created = await repository.createCategory(data);
      return {
        id: String(created._id || created.id || ""),
        slug: String(created.slug || ""),
        name: String(created.name || ""),
        nameBn: created.nameBn ? String(created.nameBn) : "",
        description: created.description ? String(created.description) : "",
        status: created.status || "published",
      };
    },

    async listCollections() {
      const docs = await repository.listCollections();
      return docs.map((doc) => ({
        id: String(doc._id || doc.id || ""),
        slug: String(doc.slug || ""),
        title: String(doc.title || ""),
        titleBn: doc.titleBn ? String(doc.titleBn) : "",
        group: doc.group || "primary",
        status: doc.status || "published",
      }));
    },
  };
}
