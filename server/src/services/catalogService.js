import {
  normalizeCollectionSlug,
  normalizeProductSlug,
  parsePaginationQuery,
  parseShopAllQuery,
  toPublicCollection,
  toPublicProduct,
  toPublicProductDetail,
} from "../lib/catalogValidation.js";
import { AppError, ERROR_CODES } from "../lib/errors.js";
import { buildPaginationMeta } from "../lib/response.js";

/**
 * Creates a catalog service backed by an injectable repository so unit tests run cleanly
 * without requiring a live MongoDB server.
 *
 * @param {{
 *   findPublishedCategories?: () => Promise<any[]>,
 *   findPublishedCollections: () => Promise<any[]>,
 *   findCollectionBySlug: (slug: string) => Promise<any | null>,
 *   countPublishedProductsByCollection: (slug: string) => Promise<number>,
 *   findPublishedProductsByCollection: (slug: string, opts: { skip: number, limit: number }) => Promise<{ items: any[], total: number }>,
 *   searchPublishedProducts?: (params: {
 *     q: string,
 *     category: string,
 *     collection: string,
 *     minPrice: number | null,
 *     maxPrice: number | null,
 *     onOffer: boolean,
 *     sort: "newest" | "price_asc" | "price_desc" | "name_asc",
 *     skip: number,
 *     limit: number,
 *   }) => Promise<{ items: any[], total: number }>,
 *   findNewArrivals: (opts: { skip: number, limit: number }) => Promise<{ items: any[], total: number }>,
 *   getQualifyingSalesProductRanking: (limit: number) => Promise<Array<{ productId: string, netQty: number }>>,
 *   findPublishedProductsByIds: (ids: string[]) => Promise<any[]>,
 *   findCuratedBestSellers: (opts: { skip: number, limit: number }) => Promise<{ items: any[], total: number }>,
 *   findPublishedProductBySlug?: (slug: string) => Promise<any | null>,
 *   findRelatedPublishedProducts?: (product: any, limit?: number) => Promise<any[]>,
 * }} repository
 */
export function createCatalogService(repository) {
  return {
    /**
     * Lists published categories for Shop All filter controls.
     */
    async listCategories() {
      if (typeof repository.findPublishedCategories !== "function") {
        return [];
      }
      const categories = await repository.findPublishedCategories();
      return categories
        .filter((item) => item && item.status === "published")
        .map((item) => ({
          slug: String(item.slug || ""),
          name: String(item.name || ""),
          nameBn: item.nameBn ? String(item.nameBn) : "",
        }));
    },

    /**
     * Lists published collections with counts of published & available products.
     */
    async listCollections() {
      const collections = await repository.findPublishedCollections();
      return Promise.all(
        collections
          .filter((item) => item && item.status === "published")
          .map(async (item) => {
            const count = await repository.countPublishedProductsByCollection(item.slug);
            return toPublicCollection(item, count);
          }),
      );
    },

    /**
     * Validated Shop All search, category, collection, price range, offer filter, sort, and pagination.
     */
    async searchProducts(query = {}) {
      const params = parseShopAllQuery(query);
      if (typeof repository.searchPublishedProducts !== "function") {
        throw new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Product search is temporarily unavailable.",
        });
      }

      const { items, total } = await repository.searchPublishedProducts({
        q: params.q,
        category: params.category,
        collection: params.collection,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        onOffer: params.onOffer,
        sort: params.sort,
        skip: params.skip,
        limit: params.pageSize,
      });

      const visibleItems = items
        .filter((item) => item && item.status === "published" && item.isAvailable === true)
        .map(toPublicProduct);

      return {
        data: visibleItems,
        pagination: buildPaginationMeta({
          page: params.page,
          pageSize: params.pageSize,
          total,
        }),
        appliedFilters: {
          q: params.q,
          category: params.category,
          collection: params.collection,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          onOffer: params.onOffer,
          sort: params.sort,
        },
      };
    },

    /**
     * Fetches one published collection and a bounded page of its published, available products.
     */
    async getCollectionProducts(rawSlug, query = {}) {
      const slug = normalizeCollectionSlug(rawSlug);
      const { page, pageSize, skip } = parsePaginationQuery(query);

      const collectionDoc = await repository.findCollectionBySlug(slug);
      if (!collectionDoc || collectionDoc.status !== "published") {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "The requested collection was not found.",
        });
      }

      const { items, total } = await repository.findPublishedProductsByCollection(slug, {
        skip,
        limit: pageSize,
      });

      const visibleItems = items
        .filter((item) => item && item.status === "published" && item.isAvailable === true)
        .map(toPublicProduct);

      return {
        data: {
          collection: toPublicCollection(collectionDoc, total),
          items: visibleItems,
        },
        pagination: buildPaginationMeta({ page, pageSize, total }),
      };
    },

    /**
     * Lists published, available products ordered strictly by publishedAt descending.
     */
    async getNewArrivals(query = {}) {
      const { page, pageSize, skip } = parsePaginationQuery(query);
      const { items, total } = await repository.findNewArrivals({
        skip,
        limit: pageSize,
      });

      const visibleItems = items
        .filter((item) => item && item.status === "published" && item.isAvailable === true)
        .sort((a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime())
        .map(toPublicProduct);

      return {
        data: visibleItems,
        pagination: buildPaginationMeta({ page, pageSize, total }),
      };
    },

    /**
     * Ranks Best Sellers ONLY from non-demo MongoDB orders in Paid or Delivered status.
     * Falls back to curated products with no sales-backed claim when no qualifying orders exist.
     */
    async getBestSellers(query = {}) {
      const { page, pageSize, skip } = parsePaginationQuery(query);
      const ranking = await repository.getQualifyingSalesProductRanking(pageSize * 5);

      if (Array.isArray(ranking) && ranking.length > 0) {
        const pagedRanking = ranking.slice(skip, skip + pageSize);
        const ids = pagedRanking.map((entry) => entry.productId);
        const docs = ids.length > 0 ? await repository.findPublishedProductsByIds(ids) : [];
        const docMap = new Map(
          docs
            .filter((item) => item && item.status === "published" && item.isAvailable === true)
            .map((item) => [String(item._id || item.id), item]),
        );

        const ordered = pagedRanking
          .map((entry) => docMap.get(entry.productId))
          .filter(Boolean)
          .map(toPublicProduct);

        if (ordered.length > 0) {
          return {
            data: {
              rankingSource: "verified_sales",
              claimAllowed: true,
              label: "Best Sellers",
              notice: "Ranked by net item quantity from qualifying non-demo Paid and Delivered orders.",
              items: ordered,
            },
            pagination: buildPaginationMeta({ page, pageSize, total: ranking.length }),
          };
        }
      }

      const { items, total } = await repository.findCuratedBestSellers({
        skip,
        limit: pageSize,
      });

      const curatedItems = items
        .filter((item) => item && item.status === "published" && item.isAvailable === true)
        .map(toPublicProduct);

      return {
        data: {
          rankingSource: "curated",
          claimAllowed: false,
          label: "Curated Selection",
          notice:
            "Displayed as curated until qualifying non-demo Paid or Delivered order sales exist.",
          items: curatedItems,
        },
        pagination: buildPaginationMeta({ page, pageSize, total }),
      };
    },

    /**
     * Fetches a single published product by slug along with up to 3 related available products.
     */
    async getProductBySlug(rawSlug) {
      const slug = normalizeProductSlug(rawSlug);
      if (typeof repository.findPublishedProductBySlug !== "function") {
        throw new AppError({
          status: 503,
          code: ERROR_CODES.SERVICE_UNAVAILABLE,
          message: "Product details are temporarily unavailable.",
        });
      }

      const doc = await repository.findPublishedProductBySlug(slug);
      if (!doc || doc.status !== "published") {
        throw new AppError({
          status: 404,
          code: ERROR_CODES.NOT_FOUND,
          message: "The requested product was not found.",
        });
      }

      const relatedDocs =
        typeof repository.findRelatedPublishedProducts === "function"
          ? await repository.findRelatedPublishedProducts(doc, 3)
          : [];

      const relatedProducts = relatedDocs
        .filter((item) => item && item.status === "published" && item.isAvailable === true && item.slug !== doc.slug)
        .slice(0, 3)
        .map(toPublicProduct);

      return {
        product: toPublicProductDetail(doc),
        relatedProducts,
      };
    },
  };
}
