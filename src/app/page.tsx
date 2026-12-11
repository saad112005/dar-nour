import Link from "next/link";
import { Suspense } from "react";
import { HeroSection } from "@/components/HeroSection";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
import { Reveal } from "@/components/Reveal";
import { getFeaturedProducts, listCategories } from "@/lib/products";
import { ProductIllustration } from "@/components/ProductIllustration";

async function Featured() {
  const products = await getFeaturedProducts(4);
  if (products.length === 0) return <p className="text-cream/60">La collection arrive bientôt.</p>;
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {products.map((p, i) => (
        <Reveal key={p.id} delay={i * 0.08}>
          <ProductCard product={p} />
        </Reveal>
      ))}
    </div>
  );
}

const categoryArt: Record<string, { model3d: string; color: string; accent: string }> = {
  luminaires: { model3d: "lantern", color: "#C8963E", accent: "#F2A93B" },
  "art-de-la-table": { model3d: "teapot", color: "#D2D4D8", accent: "#8E949C" },
  ceramique: { model3d: "tagine", color: "#B5523B", accent: "#F5EBDD" },
  "deco-textile": { model3d: "pouf", color: "#B5762E", accent: "#F5EBDD" },
};

async function Categories() {
  const categories = await listCategories();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map((c, i) => {
        const art = categoryArt[c.slug] ?? categoryArt.ceramique;
        return (
          <Reveal key={c.id} delay={i * 0.06}>
            <Link
              href={`/boutique?category=${c.slug}`}
              className="group flex h-full items-center gap-4 rounded-2xl border border-cream/10 bg-night-2 p-4 transition hover:border-brass/50"
            >
              <ProductIllustration {...art} glow={false} className="h-20 w-20 shrink-0 transition group-hover:scale-110" />
              <div>
                <h3 className="font-serif text-xl group-hover:text-brass-light">{c.name}</h3>
                <p className="text-xs text-cream/50">{c._count.products} pièces</p>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}

const crafts = [
  {
    title: "La ciselure",
    text: "Au marteau et au burin, les dinandiers de Fès découpent le laiton motif par motif. Une lanterne demande jusqu'à quatre jours de travail.",
    stat: "4 jours",
    statLabel: "pour une lanterne",
  },
  {
    title: "L'émail",
    text: "À Safi et à Tamegroute, la terre est tournée, séchée, peinte au pinceau puis cuite deux fois. Chaque coulure d'émail est unique.",
    stat: "2 cuissons",
    statLabel: "au four à bois",
  },
  {
    title: "La broderie",
    text: "Le cuir tanné à Chouara est brodé au fil de soie par des maâlem, les maîtres artisans qui transmettent leur geste depuis des générations.",
    stat: "12 artisans",
    statLabel: "partenaires",
  },
];

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="label text-brass">La sélection</p>
            <h2 className="font-serif text-4xl sm:text-5xl">Pièces coups de cœur</h2>
          </div>
          <Link href="/boutique" className="text-sm text-cream/70 underline-offset-4 hover:text-brass-light hover:underline">
            Toute la boutique →
          </Link>
        </Reveal>
        <Suspense fallback={<ProductGridSkeleton />}>
          <Featured />
        </Suspense>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <Reveal className="mb-8">
          <p className="label text-brass">Les univers</p>
          <h2 className="font-serif text-4xl">Parcourir par catégorie</h2>
        </Reveal>
        <Suspense fallback={<div className="h-28 animate-pulse rounded-2xl bg-night-2" />}>
          <Categories />
        </Suspense>
      </section>

      <section id="savoir-faire" className="moorish-pattern mt-24 scroll-mt-20 border-y border-cream/10 bg-night-2/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="label text-brass">Savoir-faire</p>
            <h2 className="text-balance font-serif text-4xl sm:text-5xl">Des gestes séculaires, une vitrine en 3D</h2>
            <p className="mt-4 text-cream/65">
              Nous travaillons en direct avec des ateliers familiaux. Le prix est juste pour l&apos;artisan, et la 3D
              vous montre la pièce telle qu&apos;elle est, avant même de la recevoir.
            </p>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {crafts.map((c, i) => (
              <Reveal key={c.title} delay={i * 0.1} className="rounded-2xl border border-cream/10 bg-night/70 p-7">
                <p className="font-serif text-5xl text-brass-light">{c.stat}</p>
                <p className="text-xs uppercase tracking-[0.2em] text-cream/45">{c.statLabel}</p>
                <h3 className="mt-6 font-serif text-2xl">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/60">{c.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <Reveal className="relative overflow-hidden rounded-3xl border border-brass/30 bg-gradient-to-br from-night-3 to-night-2 p-10 sm:p-14">
          <div className="max-w-xl">
            <h2 className="font-serif text-4xl">Livraison offerte dès 1 000 DH</h2>
            <p className="mt-3 text-cream/65">Partout au Maroc, emballage protégé, en 3 à 5 jours. Retours acceptés pendant 14 jours.</p>
            <Link href="/boutique" className="btn-primary mt-7">Commencer mes achats</Link>
          </div>
          <ProductIllustration model3d="lantern:tall" color="#C8963E" accent="#F2A93B" className="pointer-events-none absolute -right-6 -top-4 hidden h-[130%] opacity-80 md:block" />
        </Reveal>
      </section>
    </>
  );
}
