import express from "express";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { sendSuccess } from "../lib/response.js";
import { createCatalogService } from "../services/catalogService.js";

/**
 * Creates public catalog routes (Slice 2 + Slice 3). Returns 503 SERVICE_UNAVAILABLE safely
 * when database connectivity is not ready rather than falling back to hidden mock data.
 *
 * @param {{
 *   catalogService?: ReturnType<typeof createCatalogService>,
 *   repository?: Parameters<typeof createCatalogService>[0],
 *   isDatabaseReady?: () => boolean,
 * }} options
 */
export function createCatalogRouter({ catalogService, repository, isDatabaseReady } = {}) {
  const router = express.Router();
  const service = catalogService || createCatalogService(repository);

  function ensureReady(_req, _res, next) {
    if (typeof isDatabaseReady === "function" && !isDatabaseReady()) {
      next(
        new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Catalog data is temporarily unavailable. Please try again shortly.",
        }),
      );
      return;
    }
    next();
  }

  router.get("/categories", ensureReady, async (_req, res, next) => {
    try {
      const categories = await service.listCategories();
      sendSuccess(res, categories);
    } catch (error) {
      next(error);
    }
  });

  router.get("/collections", ensureReady, async (_req, res, next) => {
    try {
      const collections = await service.listCollections();
      sendSuccess(res, collections);
    } catch (error) {
      next(error);
    }
  });

  router.get("/collections/:slug", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getCollectionProducts(req.params.slug, req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.get("/products", ensureReady, async (req, res, next) => {
    try {
      const result = await service.searchProducts(req.query);
      sendSuccess(res, result.data, {
        meta: { pagination: result.pagination },
      });
    } catch (error) {
      next(error);
    }
  });

  router.get("/products/new-arrivals", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getNewArrivals(req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.get("/products/best-sellers", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getBestSellers(req.query);
      sendSuccess(res, result.data, { meta: { pagination: result.pagination } });
    } catch (error) {
      next(error);
    }
  });

  router.get("/products/:slug", ensureReady, async (req, res, next) => {
    try {
      const result = await service.getProductBySlug(req.params.slug);
      sendSuccess(res, result);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
