import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProductBySlug } from "@/lib/products";
import { ProductExperience } from "@/components/ProductExperience";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Pièce introuvable" };
  return { title: product.name, description: product.tagline };
}

async function Product({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const { category, variants, ...rest } = product;
  return (
    <>
      <nav className="mb-6 text-sm text-cream/50" aria-label="Fil d'Ariane">
        <Link href="/boutique" className="hover:text-brass-light">Boutique</Link>
        <span className="mx-2">/</span>
        <Link href={`/boutique?category=${category.slug}`} className="hover:text-brass-light">{category.name}</Link>
        <span className="mx-2">/</span>
        <span className="text-cream/80">{rest.name}</span>
      </nav>
      <ProductExperience
        product={{
          slug: rest.slug,
          name: rest.name,
          tagline: rest.tagline,
          description: rest.description,
          priceCents: rest.priceCents,
          material: rest.material,
          dimensions: rest.dimensions,
          origin: rest.origin,
          model3d: rest.model3d,
          category,
          variants: variants.map((v) => ({
            id: v.id, name: v.name, color: v.color, accent: v.accent, priceDeltaCents: v.priceDeltaCents, stock: v.stock,
          })),
        }}
      />
    </>
  );
}

function ProductSkeleton() {
  return (
    <div className="grid animate-pulse gap-10 lg:grid-cols-[1.25fr_1fr]">
      <div className="aspect-square rounded-3xl bg-night-2" />
      <div className="space-y-4">
        <div className="h-4 w-32 rounded bg-night-2" />
        <div className="h-12 w-3/4 rounded bg-night-2" />
        <div className="h-6 w-1/2 rounded bg-night-2" />
        <div className="h-10 w-28 rounded bg-night-2" />
      </div>
    </div>
  );
}

export default function ProductPage({ params }: { params: Params }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </div>
  );
}
