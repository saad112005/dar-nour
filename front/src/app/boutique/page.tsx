import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogFilters } from "@/components/CatalogFilters";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { BackendError, listCategories, listProducts } from "@/lib/backend";

export const metadata: Metadata = {
  title: "Boutique",
  description: "Toutes les pièces Dar Nour : luminaires, art de la table, céramique, déco et textile.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Filters() {
  const categories = await listCategories();
  return <CatalogFilters categories={categories} />;
}

async function Results({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const pick = (k: string) => {
    const v = raw[k];
    return Array.isArray(v) ? v[0] : v;
  };
  let products;
  try {
    products = await listProducts({ category: pick("category"), q: pick("q"), min: pick("min"), max: pick("max"), sort: pick("sort") });
  } catch (e) {
    // Filtre invalide (400) : on affiche tout le catalogue plutôt qu'une erreur
    if (e instanceof BackendError && e.status === 400) products = await listProducts({});
    else throw e;
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-cream/15 p-14 text-center">
        <p className="font-serif text-2xl">Aucune pièce ne correspond</p>
        <p className="mt-2 text-sm text-cream/55">Essayez une autre recherche ou retirez un filtre.</p>
      </div>
    );
  }
  return (
    <>
      <p className="mb-5 text-sm text-cream/50">{products.length} pièce{products.length > 1 ? "s" : ""}</p>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </>
  );
}

export default function BoutiquePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="mb-10">
        <p className="label text-brass">Boutique</p>
        <h1 className="font-serif text-5xl">Toutes les pièces</h1>
        <p className="mt-3 max-w-xl text-cream/60">Faites main au Maroc, chacune visible en 3D. Filtrez par univers, par prix, ou cherchez une matière.</p>
      </header>
      <div className="mb-10">
        <Suspense fallback={<div className="h-36 animate-pulse rounded-2xl bg-night-2" />}>
          <Filters />
        </Suspense>
      </div>
      <Suspense fallback={<ProductGridSkeleton count={8} />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
