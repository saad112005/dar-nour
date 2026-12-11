"use client";
import Link from "next/link";
import { useCart, type CartItem } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { ProductIllustration } from "./ProductIllustration";

export function QuantityStepper({ item }: { item: CartItem }) {
  const setQuantity = useCart((s) => s.setQuantity);
  return (
    <div className="inline-flex items-center rounded-full border border-cream/15">
      <button className="h-8 w-8 text-cream/70 hover:text-brass" onClick={() => setQuantity(item.variantId, item.quantity - 1)} aria-label="Diminuer la quantité">
        −
      </button>
      <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{item.quantity}</span>
      <button
        className="h-8 w-8 text-cream/70 hover:text-brass disabled:opacity-30"
        onClick={() => setQuantity(item.variantId, item.quantity + 1)}
        disabled={item.quantity >= Math.min(20, item.stock)}
        aria-label="Augmenter la quantité"
      >
        +
      </button>
    </div>
  );
}

export function CartLines({ items, compact = false, onNavigate }: { items: CartItem[]; compact?: boolean; onNavigate?: () => void }) {
  const remove = useCart((s) => s.remove);
  return (
    <ul className="divide-y divide-cream/10">
      {items.map((item) => (
        <li key={item.variantId} className="flex gap-4 py-4">
          <Link href={`/produit/${item.productSlug}`} onClick={onNavigate} className={`shrink-0 rounded-xl bg-night-3 ${compact ? "h-20 w-20" : "h-28 w-28"}`}>
            <ProductIllustration model3d={item.model3d} color={item.color} accent={item.accent} className="h-full w-full p-1" glow={false} />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/produit/${item.productSlug}`} onClick={onNavigate} className="block truncate font-serif text-lg leading-tight hover:text-brass-light">
                  {item.productName}
                </Link>
                <p className="mt-0.5 truncate text-xs text-cream/55">{item.variantName}</p>
                {item.quantity > item.stock && <p className="mt-1 text-xs text-terracotta">Plus que {item.stock} en stock</p>}
              </div>
              <p className="shrink-0 text-sm font-medium tabular-nums">{formatPrice(item.unitPriceCents * item.quantity)}</p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <QuantityStepper item={item} />
              <button onClick={() => remove(item.variantId)} className="text-xs text-cream/50 underline-offset-4 hover:text-terracotta hover:underline">
                Retirer
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
