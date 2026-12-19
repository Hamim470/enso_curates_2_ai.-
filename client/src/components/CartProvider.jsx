"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { MAX_CART_QUANTITY } from "@/lib/orders";

const STORAGE_KEY = "enso_curates_cart_v1";

const CartContext = createContext({
  items: [],
  hydrated: false,
  itemCount: 0,
  subtotalBdt: 0,
  addItem: () => {},
  updateQuantity: () => {},
  removeItem: () => {},
  clearCart: () => {},
});

function sanitizeStoredItems(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry) => entry && typeof entry.slug === "string" && entry.slug.trim())
    .slice(0, 20)
    .map((entry) => {
      const maxQty =
        typeof entry.maxQty === "number" && entry.maxQty > 0
          ? Math.min(Math.floor(entry.maxQty), MAX_CART_QUANTITY)
          : MAX_CART_QUANTITY;
      const qty = Math.min(Math.max(1, Math.floor(Number(entry.quantity) || 1)), maxQty);
      return {
        slug: String(entry.slug),
        name: String(entry.name || entry.slug),
        nameBn: entry.nameBn ? String(entry.nameBn) : "",
        priceBdt: Number(entry.priceBdt || 0),
        imageUrl: typeof entry.imageUrl === "string" ? entry.imageUrl : "",
        imageAlt: typeof entry.imageAlt === "string" ? entry.imageAlt : "",
        quantity: qty,
        maxQty,
      };
    });
}

/**
 * Client-side cart state persisted in localStorage.
 * Stores display snapshots only — backend POST /api/orders always re-validates prices and stock.
 */
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setItems(sanitizeStoredItems(JSON.parse(saved)));
      }
    } catch {
      // Ignore storage errors (private browsing or corrupt payload).
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors.
    }
  }, [items, hydrated]);

  const addItem = useCallback((product, requestedQty = 1) => {
    if (!product || !product.slug || product.isAvailable === false) return;
    const maxQty =
      typeof product.stockQuantity === "number" && product.stockQuantity > 0
        ? Math.min(Math.floor(product.stockQuantity), MAX_CART_QUANTITY)
        : MAX_CART_QUANTITY;
    const qtyToAdd = Math.max(1, Math.floor(Number(requestedQty) || 1));

    setItems((prev) => {
      const existing = prev.find((item) => item.slug === product.slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === product.slug
            ? {
                ...item,
                name: String(product.name || item.name),
                nameBn: product.nameBn ? String(product.nameBn) : item.nameBn,
                priceBdt: Number(product.priceBdt ?? item.priceBdt),
                maxQty,
                quantity: Math.min(item.quantity + qtyToAdd, maxQty),
              }
            : item,
        );
      }

      if (prev.length >= 20) return prev;
      return [
        ...prev,
        {
          slug: String(product.slug),
          name: String(product.name || product.slug),
          nameBn: product.nameBn ? String(product.nameBn) : "",
          priceBdt: Number(product.priceBdt || 0),
          imageUrl: product.primaryImage?.url || product.images?.[0]?.url || "",
          imageAlt: product.primaryImage?.alt || product.name || "",
          quantity: Math.min(qtyToAdd, maxQty),
          maxQty,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((slug, nextQuantity) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.slug !== slug) return item;
        const clamped = Math.min(Math.max(1, Math.floor(Number(nextQuantity) || 1)), item.maxQty);
        return { ...item, quantity: clamped };
      }),
    );
  }, []);

  const removeItem = useCallback((slug) => {
    setItems((prev) => prev.filter((item) => item.slug !== slug));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalBdt = items.reduce((sum, item) => sum + item.priceBdt * item.quantity, 0);
    return {
      items,
      hydrated,
      itemCount,
      subtotalBdt: Math.round(subtotalBdt * 100) / 100,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
