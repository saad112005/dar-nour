"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

type Category = { slug: string; name: string; _count: { products: number } };

const priceRanges = [
  { label: "Tous les prix", min: "", max: "" },
  { label: "Moins de 300 DH", min: "", max: "300" },
  { label: "300 – 700 DH", min: "300", max: "700" },
  { label: "Plus de 700 DH", min: "700", max: "" },
];

export function CatalogFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const first = useRef(true);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  }

  // Recherche avec anti-rebond
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      if ((params.get("q") ?? "") !== q) update({ q });
    }, 350);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const category = params.get("category") ?? "";
  const min = params.get("min") ?? "";
  const max = params.get("max") ?? "";
  const sort = params.get("sort") ?? "featured";
  const activeRange = priceRanges.findIndex((r) => r.min === min && r.max === max);

  return (
    <div className="space-y-5" aria-busy={pending}>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Rechercher</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-cream/40" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Lanterne, laiton, Safi…"
            className="field pl-12"
          />
        </label>
        <label className="sm:w-56">
          <span className="sr-only">Trier</span>
          <select value={sort} onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })} className="field">
            <option value="featured">Coups de cœur</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
            <option value="newest">Nouveautés</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Catégories">
        <Chip active={!category} onClick={() => update({ category: "" })}>Tout</Chip>
        {categories.map((c) => (
          <Chip key={c.slug} active={category === c.slug} onClick={() => update({ category: c.slug })}>
            {c.name} <span className="opacity-50">{c._count.products}</span>
          </Chip>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Prix">
        {priceRanges.map((r, i) => (
          <Chip key={r.label} small active={activeRange === i || (i === 0 && activeRange === -1 && !min && !max)} onClick={() => update({ min: r.min, max: r.max })}>
            {r.label}
          </Chip>
        ))}
      </div>
      {pending && <div className="h-0.5 w-full overflow-hidden rounded bg-night-3"><div className="h-full w-1/3 animate-pulse bg-brass" /></div>}
    </div>
  );
}

function Chip({ active, small, onClick, children }: { active: boolean; small?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border transition ${small ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"} ${
        active ? "border-brass bg-brass text-night" : "border-cream/15 text-cream/75 hover:border-brass/60 hover:text-cream"
      }`}
    >
      {children}
    </button>
  );
}
