"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCart, cartTotals } from "@/store/cart";
import { formatPrice, FREE_SHIPPING_THRESHOLD } from "@/lib/format";
import { CartLines } from "./CartLines";

export function CartDrawer() {
  const { items, open, setOpen } = useCart();
  const { count, subtotal } = cartTotals(items);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Panier"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-cream/10 bg-night shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
          >
            <div className="flex items-center justify-between border-b border-cream/10 px-6 py-5">
              <h2 className="font-serif text-2xl">Votre panier <span className="text-base text-cream/50">({count})</span></h2>
              <button onClick={() => setOpen(false)} className="rounded-full p-2 text-cream/70 hover:text-brass" aria-label="Fermer le panier">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="font-serif text-2xl text-cream/80">Votre panier est vide</p>
                <p className="text-sm text-cream/50">Laissez-vous guider par la lumière des lanternes de Fès.</p>
                <Link href="/boutique" onClick={() => setOpen(false)} className="btn-primary mt-2">Découvrir la boutique</Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6">
                  <CartLines items={items} compact onNavigate={() => setOpen(false)} />
                </div>
                <div className="space-y-4 border-t border-cream/10 px-6 py-5">
                  <p className="text-xs text-cream/60">
                    {remaining > 0 ? <>Plus que <strong className="text-brass-light">{formatPrice(remaining)}</strong> pour la livraison offerte</> : "✦ Livraison offerte"}
                  </p>
                  <div className="flex justify-between text-lg">
                    <span>Sous-total</span>
                    <span className="font-semibold tabular-nums">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/panier" onClick={() => setOpen(false)} className="btn-ghost">Voir le panier</Link>
                    <Link href="/commande" onClick={() => setOpen(false)} className="btn-primary">Commander</Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
