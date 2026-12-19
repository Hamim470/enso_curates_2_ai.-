/**
 * Shared JSDoc contracts for Slice 5 COD & Contact-to-Order checkout (free build; no payment gateway).
 */

/**
 * @typedef {{ slug: string, quantity: number }} OrderItemInput
 */

/**
 * @typedef {{
 *   name: string,
 *   phone: string,
 *   email?: string,
 *   address: string,
 *   city: string,
 *   notes?: string,
 * }} OrderCustomerInput
 */

/**
 * @typedef {{
 *   items: OrderItemInput[],
 *   customer: OrderCustomerInput,
 *   deliveryZone: "inside_dhaka" | "outside_dhaka",
 *   paymentMethod: "COD" | "CONTACT_ORDER",
 * }} CreateOrderRequest
 */

/**
 * @typedef {{
 *   productId: string,
 *   slug: string,
 *   name: string,
 *   unitPriceBdt: number,
 *   quantity: number,
 *   lineTotalBdt: number,
 * }} ConfirmedOrderItem
 */

/**
 * @typedef {{
 *   orderNumber: string,
 *   status: "Pending COD" | "Contact Pending",
 *   paymentMethod: "COD" | "CONTACT_ORDER",
 *   deliveryZone: "inside_dhaka" | "outside_dhaka",
 *   currency: "BDT",
 *   subtotalBdt: number,
 *   deliveryFeeBdt: number,
 *   totalBdt: number,
 *   items: ConfirmedOrderItem[],
 *   nextSteps: string,
 *   createdAt: string,
 * }} OrderConfirmation
 */
