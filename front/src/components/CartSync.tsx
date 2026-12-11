"use client";
import { useEffect, useRef } from "react";
import { useCart, type CartItem } from "@/store/cart";

/**
 * Synchronise le panier local (localStorage) avec le panier du compte :
 * - à la connexion : fusion (mode "merge")
 * - ensuite : chaque modification est envoyée (mode "replace", avec anti-rebond)
 */
export function CartSync({ userId }: { userId: string | null }) {
  const syncedFor = useRef<string | null>(null);

  useEffect(() => {
    if (!userId) {
      syncedFor.current = null;
      return;
    }
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let skipNext = false;

    const push = async (items: CartItem[]) => {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "replace", items: items.map(({ variantId, quantity }) => ({ variantId, quantity })) }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { items: CartItem[] };
      // Le serveur peut corriger une quantité (stock) : on applique sans renvoyer
      skipNext = true;
      useCart.getState().replace(data.items);
    };

    const merge = async () => {
      const local = useCart.getState().items;
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "merge", items: local.map(({ variantId, quantity }) => ({ variantId, quantity })) }),
      });
      if (!res.ok || cancelled) return;
      const data = (await res.json()) as { items: CartItem[] };
      skipNext = true;
      useCart.getState().replace(data.items);
      useCart.getState().setSynced(true);
      syncedFor.current = userId;
    };

    if (syncedFor.current !== userId) void merge();

    const unsub = useCart.subscribe((state, prev) => {
      if (state.items === prev.items || syncedFor.current !== userId) return;
      if (skipNext) {
        skipNext = false;
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => void push(state.items), 500);
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsub();
    };
  }, [userId]);

  return null;
}
