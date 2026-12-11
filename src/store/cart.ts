"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  quantity: number;
  productSlug: string;
  productName: string;
  variantName: string;
  color: string;
  accent: string;
  model3d: string;
  unitPriceCents: number;
  stock: number;
};

type CartState = {
  items: CartItem[];
  /** true quand le panier a été fusionné avec celui du compte */
  synced: boolean;
  open: boolean;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  setQuantity: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  replace: (items: CartItem[]) => void;
  setSynced: (v: boolean) => void;
  setOpen: (v: boolean) => void;
};

/** Panier persistant (localStorage) — synchronisé avec /api/cart quand l'utilisateur est connecté. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      synced: false,
      open: false,
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.variantId === item.variantId);
          const max = Math.max(1, Math.min(20, item.stock));
          if (existing) {
            return {
              open: true,
              items: s.items.map((i) =>
                i.variantId === item.variantId ? { ...i, ...item, quantity: Math.min(max, i.quantity + qty) } : i,
              ),
            };
          }
          return { open: true, items: [...s.items, { ...item, quantity: Math.min(max, qty) }] };
        }),
      setQuantity: (variantId, qty) =>
        set((s) => ({
          items: s.items
            .map((i) => (i.variantId === variantId ? { ...i, quantity: Math.max(0, Math.min(20, i.stock, qty)) } : i))
            .filter((i) => i.quantity > 0),
        })),
      remove: (variantId) => set((s) => ({ items: s.items.filter((i) => i.variantId !== variantId) })),
      clear: () => set({ items: [] }),
      replace: (items) => set({ items }),
      setSynced: (synced) => set({ synced }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "dar-nour-cart",
      version: 1,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);

export function cartTotals(items: CartItem[]) {
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.quantity * i.unitPriceCents, 0);
  return { count, subtotal };
}
