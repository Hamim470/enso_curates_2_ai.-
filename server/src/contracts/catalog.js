/**
 * Shared JSDoc contracts for Slice 2 catalog, collections, New Arrivals, and Best Sellers.
 * Matching server routes and client/src/lib/catalogContracts.js.
 */

/**
 * @typedef {{ url: string, publicId: string, alt: string, width?: number, height?: number }} ProductImage
 */

/**
 * @typedef {{
 *   id: string,
 *   slug: string,
 *   name: string,
 *   nameBn?: string,
 *   shortDescription: string,
 *   priceBdt: number,
 *   compareAtPriceBdt?: number | null,
 *   currency: "BDT",
 *   isAvailable: boolean,
 *   status: "draft" | "published" | "archived",
 *   availabilityLabel: "In stock" | "Out of stock",
 *   categorySlug: string,
 *   categoryName: string,
 *   collections: string[],
 *   primaryImage: ProductImage | null,
 *   images: ProductImage[],
 *   publishedAt: string | null,
 *   isOffer: boolean,
 *   offerLabel?: string | null,
 *   isDemo?: boolean
 * }} PublicProduct
 */

/**
 * @typedef {{
 *   slug: string,
 *   title: string,
 *   titleBn?: string,
 *   description: string,
 *   descriptionBn?: string,
 *   group: "primary" | "products" | "special",
 *   productCount?: number
 * }} PublicCollection
 */

/**
 * @typedef {{
 *   collection: PublicCollection,
 *   items: PublicProduct[]
 * }} CollectionProductsPayload
 */

/**
 * @typedef {{
 *   rankingSource: "verified_sales" | "curated",
 *   claimAllowed: boolean,
 *   label: string,
 *   notice: string,
 *   items: PublicProduct[]
 * }} BestSellersPayload
 */

/**
 * @typedef {PublicProduct & {
 *   description: string,
 *   stockQuantity: number | null,
 * }} PublicProductDetail
 */

/**
 * @typedef {{
 *   product: PublicProductDetail,
 *   relatedProducts: PublicProduct[]
 * }} ProductDetailPayload
 */
