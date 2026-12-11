"use client";
import Link from "next/link";
import { useCart, cartTotals } from "@/store/cart";
import { useHydrated } from "@/lib/hooks";
import { formatPrice, shippingFor } from "@/lib/format";
import { CartLines } from "./CartLines";

export function CartPageContent() {
  const items = useCart((s) => s.items);
  const hydrated = useHydrated();
  if (!hydrated) return <div className="h-48 animate-pulse rounded-2xl bg-night-2" />;

  const { subtotal } = cartTotals(items);
  const shipping = shippingFor(subtotal);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-cream/15 p-14 text-center">
        <p className="font-serif text-2xl">Votre panier est vide</p>
        <Link href="/boutique" className="btn-primary mt-6">Découvrir la boutique</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <CartLines items={items} />
      <aside className="h-fit space-y-4 rounded-2xl border border-cream/10 bg-night-2 p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl">Récapitulatif</h2>
        <div className="flex justify-between text-sm"><span className="text-cream/60">Sous-total</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between text-sm"><span className="text-cream/60">Livraison</span><span className="tabular-nums">{shipping === 0 ? "Offerte" : formatPrice(shipping)}</span></div>
        <div className="flex justify-between border-t border-cream/10 pt-4 text-lg font-semibold"><span>Total</span><span className="tabular-nums">{formatPrice(subtotal + shipping)}</span></div>
        <Link href="/commande" className="btn-primary w-full">Passer la commande</Link>
        <p className="text-center text-xs text-cream/45">Paiement simulé · aucune carte réelle débitée</p>
      </aside>
    </div>
  );
}
