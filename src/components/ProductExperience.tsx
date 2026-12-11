"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Viewer3D } from "./three/Scene3D";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";

type Variant = { id: string; name: string; color: string; accent: string; priceDeltaCents: number; stock: number };
type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  priceCents: number;
  material: string;
  dimensions: string;
  origin: string;
  model3d: string;
  category: { name: string; slug: string };
  variants: Variant[];
};

export function ProductExperience({ product }: { product: Product }) {
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const price = product.priceCents + (variant?.priceDeltaCents ?? 0);
  const soldOut = !variant || variant.stock <= 0;

  function addToCart() {
    if (!variant || soldOut) return;
    add(
      {
        variantId: variant.id,
        productSlug: product.slug,
        productName: product.name,
        variantName: variant.name,
        color: variant.color,
        accent: variant.accent,
        model3d: product.model3d,
        unitPriceCents: price,
        stock: variant.stock,
      },
      qty,
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <div className="relative">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-cream/10 bg-[#111d31] lg:sticky lg:top-24">
          {variant && <Viewer3D model3d={product.model3d} color={variant.color} accent={variant.accent} />}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center gap-6 p-4 text-[11px] uppercase tracking-[0.2em] text-cream/45">
            <span>Glisser : tourner</span>
            <span>Molette / pincer : zoomer</span>
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="flex flex-col">
        <p className="label text-brass">{product.category.name} · {product.origin}</p>
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
        <p className="mt-2 text-lg text-cream/65">{product.tagline}</p>
        <p className="mt-6 font-serif text-4xl text-brass-light tabular-nums">{formatPrice(price)}</p>

        <div className="mt-8">
          <p className="label">Finition : <span className="normal-case tracking-normal text-cream">{variant?.name}</span></p>
          <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label="Variantes">
            {product.variants.map((v) => (
              <button
                key={v.id}
                role="radio"
                aria-checked={v.id === variant?.id}
                aria-label={`${v.name}${v.stock <= 0 ? " (épuisé)" : ""}`}
                title={v.name}
                onClick={() => {
                  setVariantId(v.id);
                  setQty(1);
                }}
                className={`relative h-12 w-12 rounded-full border-2 transition ${v.id === variant?.id ? "scale-110 border-cream" : "border-cream/15 hover:border-cream/50"} ${v.stock <= 0 ? "opacity-40" : ""}`}
                style={{ background: `linear-gradient(135deg, ${v.color} 55%, ${v.accent} 55%)` }}
              >
                {v.stock <= 0 && <span className="absolute inset-0 m-auto h-0.5 w-10 rotate-45 bg-cream/80" />}
              </button>
            ))}
          </div>
          <p className={`mt-3 text-sm ${soldOut ? "text-terracotta" : variant && variant.stock <= 5 ? "text-brass-light" : "text-zellige"}`}>
            {soldOut ? "Épuisé dans cette finition" : variant.stock <= 5 ? `Plus que ${variant.stock} en stock` : "✓ En stock — expédié sous 48 h"}
          </p>
        </div>

        <div className="mt-8 flex gap-3">
          <div className="inline-flex items-center rounded-full border border-cream/20">
            <button className="h-12 w-11 text-lg text-cream/70 hover:text-brass" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Diminuer">−</button>
            <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
            <button
              className="h-12 w-11 text-lg text-cream/70 hover:text-brass disabled:opacity-30"
              onClick={() => setQty((q) => Math.min(Math.min(20, variant?.stock ?? 1), q + 1))}
              disabled={soldOut || qty >= Math.min(20, variant?.stock ?? 1)}
              aria-label="Augmenter"
            >
              +
            </button>
          </div>
          <button onClick={addToCart} disabled={soldOut} className="btn-primary flex-1 py-4 text-base">
            {soldOut ? "Épuisé" : "Ajouter au panier"}
          </button>
        </div>

        <div className="mt-10 space-y-6 border-t border-cream/10 pt-8">
          <p className="leading-relaxed text-cream/75">{product.description}</p>
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl bg-night-2 p-4"><dt className="label">Matière</dt><dd>{product.material}</dd></div>
            <div className="rounded-xl bg-night-2 p-4"><dt className="label">Dimensions</dt><dd>{product.dimensions}</dd></div>
            <div className="rounded-xl bg-night-2 p-4"><dt className="label">Origine</dt><dd>{product.origin}, Maroc</dd></div>
            <div className="rounded-xl bg-night-2 p-4"><dt className="label">Livraison</dt><dd>Offerte dès 1 000 DH</dd></div>
          </dl>
        </div>
      </motion.div>
    </div>
  );
}
