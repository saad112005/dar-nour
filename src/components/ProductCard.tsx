import Link from "next/link";
import type { ProductListItem } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { ProductIllustration } from "./ProductIllustration";

export function ProductCard({ product }: { product: ProductListItem }) {
  const first = product.variants[0];
  const minPrice = product.priceCents + Math.min(0, ...product.variants.map((v) => v.priceDeltaCents));
  const inStock = product.variants.some((v) => v.stock > 0);
  return (
    <Link
      href={`/produit/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-cream/10 bg-night-2 transition duration-300 hover:-translate-y-1 hover:border-brass/50 hover:shadow-2xl hover:shadow-brass/10"
    >
      <div className="moorish-pattern relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-night-3 to-night-2">
        {product.featured && (
          <span className="absolute left-3 top-3 z-10 rounded-full bg-brass/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-night">
            Coup de cœur
          </span>
        )}
        <span className="absolute right-3 top-3 z-10 rounded-full border border-cream/20 bg-night/60 px-2.5 py-1 text-[10px] uppercase tracking-widest text-cream/70 backdrop-blur">
          3D
        </span>
        {first && (
          <ProductIllustration
            model3d={product.model3d}
            color={first.color}
            accent={first.accent}
            className="h-full w-full p-6 transition duration-500 group-hover:scale-105"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brass">{product.category.name}</p>
        <h3 className="font-serif text-xl leading-snug text-cream group-hover:text-brass-light">{product.name}</h3>
        <p className="line-clamp-2 text-sm text-cream/55">{product.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <p className="font-medium tabular-nums">
            {product.variants.length > 1 && <span className="text-xs text-cream/50">dès </span>}
            {formatPrice(minPrice)}
          </p>
          <div className="flex -space-x-1.5" aria-label={`${product.variants.length} variantes`}>
            {product.variants.map((v) => (
              <span key={v.id} title={v.name} className="h-4 w-4 rounded-full border-2 border-night-2" style={{ background: `linear-gradient(135deg, ${v.color} 55%, ${v.accent} 55%)` }} />
            ))}
          </div>
        </div>
        {!inStock && <p className="text-xs text-terracotta">Épuisé</p>}
      </div>
    </Link>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-cream/10 bg-night-2">
          <div className="aspect-[4/5] bg-night-3" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-16 rounded bg-night-3" />
            <div className="h-5 w-3/4 rounded bg-night-3" />
            <div className="h-4 w-1/3 rounded bg-night-3" />
          </div>
        </div>
      ))}
    </div>
  );
}
