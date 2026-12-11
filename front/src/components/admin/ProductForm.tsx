"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Viewer3D } from "../three/Scene3D";

type VariantDraft = { id?: string; name: string; sku: string; color: string; accent: string; priceDeltaCents: number; stock: number };
export type ProductDraft = {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  priceCents: number;
  material: string;
  dimensions: string;
  origin: string;
  model3d: string;
  featured: boolean;
  published: boolean;
  categoryId: string;
  variants: VariantDraft[];
};

const MODELS = [
  ["lantern", "Lanterne ronde"], ["lantern:tall", "Lanterne haute"], ["lantern:small", "Lanterne de table"],
  ["teapot", "Théière gravée"], ["teapot:hammered", "Théière martelée"], ["tray", "Plateau"],
  ["tagine", "Tajine peint"], ["tagine:tall", "Tajine émaillé"], ["bowl", "Bol zellige"], ["bowl:plate", "Assiette"],
  ["vase", "Jarre berbère"], ["vase:amphora", "Amphore"], ["pouf", "Pouf cuir"], ["pouf:woven", "Pouf tissé"],
] as const;

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function ProductForm({ categories, initial }: { categories: { id: string; name: string }[]; initial?: ProductDraft }) {
  const router = useRouter();
  const [p, setP] = useState<ProductDraft>(
    initial ?? {
      name: "", slug: "", tagline: "", description: "", priceCents: 50_000, material: "", dimensions: "", origin: "Fès",
      model3d: "lantern", featured: false, published: true, categoryId: categories[0]?.id ?? "",
      variants: [{ name: "Laiton doré", sku: "", color: "#C8963E", accent: "#F2A93B", priceDeltaCents: 0, stock: 10 }],
    },
  );
  const [preview, setPreview] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ProductDraft>(k: K, v: ProductDraft[K]) => setP((d) => ({ ...d, [k]: v }));
  const setVariant = (i: number, patch: Partial<VariantDraft>) =>
    setP((d) => ({ ...d, variants: d.variants.map((v, k) => (k === i ? { ...v, ...patch } : v)) }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setDetails({});
    const { id, ...body } = p;
    const res = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      setError(data?.error?.message ?? "Enregistrement impossible");
      setDetails(data?.error?.details?.fieldErrors ?? {});
      return;
    }
    router.push("/admin/produits");
    router.refresh();
  }

  const pv = p.variants[preview] ?? p.variants[0];
  const err = (k: string) => details[k]?.[0] && <span className="mt-1 block text-xs text-terracotta">{details[k][0]}</span>;

  return (
    <form onSubmit={save} className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="label">Nom</span>
            <input className="field" value={p.name} onChange={(e) => { set("name", e.target.value); if (!initial) set("slug", slugify(e.target.value)); }} required />{err("name")}
          </label>
          <label><span className="label">Slug (URL)</span>
            <input className="field font-mono text-sm" value={p.slug} onChange={(e) => set("slug", e.target.value)} required />{err("slug")}
          </label>
        </div>
        <label className="block"><span className="label">Accroche</span>
          <input className="field" value={p.tagline} onChange={(e) => set("tagline", e.target.value)} required />{err("tagline")}
        </label>
        <label className="block"><span className="label">Description</span>
          <textarea className="field min-h-32" value={p.description} onChange={(e) => set("description", e.target.value)} required />{err("description")}
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className="label">Prix (DH)</span>
            <input className="field" type="number" min={1} step="1" value={p.priceCents / 100} onChange={(e) => set("priceCents", Math.round(Number(e.target.value) * 100))} required />{err("priceCents")}
          </label>
          <label><span className="label">Catégorie</span>
            <select className="field" value={p.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label><span className="label">Modèle 3D</span>
            <select className="field" value={p.model3d} onChange={(e) => set("model3d", e.target.value)}>
              {MODELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label><span className="label">Matière</span><input className="field" value={p.material} onChange={(e) => set("material", e.target.value)} required />{err("material")}</label>
          <label><span className="label">Dimensions</span><input className="field" value={p.dimensions} onChange={(e) => set("dimensions", e.target.value)} required />{err("dimensions")}</label>
          <label><span className="label">Origine</span><input className="field" value={p.origin} onChange={(e) => set("origin", e.target.value)} required />{err("origin")}</label>
        </div>
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={p.published} onChange={(e) => set("published", e.target.checked)} className="accent-brass" /> Publié</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={p.featured} onChange={(e) => set("featured", e.target.checked)} className="accent-brass" /> Coup de cœur (accueil)</label>
        </div>

        <fieldset className="space-y-3">
          <legend className="mb-2 flex w-full items-center justify-between font-serif text-xl">
            Variantes
            <button type="button" className="text-sm text-brass-light hover:underline"
              onClick={() => setP((d) => ({ ...d, variants: [...d.variants, { name: "", sku: "", color: "#C8963E", accent: "#1F6F5C", priceDeltaCents: 0, stock: 5 }] }))}>
              + Ajouter
            </button>
          </legend>
          {err("variants")}
          {p.variants.map((v, i) => (
            <div key={v.id ?? i} className={`grid grid-cols-2 gap-3 rounded-xl border p-4 sm:grid-cols-[1.4fr_1fr_auto_auto_90px_90px_auto] ${preview === i ? "border-brass/60" : "border-cream/10"}`} onFocus={() => setPreview(i)}>
              <input className="field py-2 text-sm" placeholder="Nom (ex. Laiton doré)" value={v.name} onChange={(e) => setVariant(i, { name: e.target.value })} required />
              <input className="field py-2 font-mono text-xs uppercase" placeholder="SKU" value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} required />
              <label className="flex items-center gap-1 text-xs text-cream/60" title="Couleur principale"><input type="color" value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} className="h-9 w-9 cursor-pointer rounded bg-transparent" /></label>
              <label className="flex items-center gap-1 text-xs text-cream/60" title="Couleur d'accent"><input type="color" value={v.accent} onChange={(e) => setVariant(i, { accent: e.target.value })} className="h-9 w-9 cursor-pointer rounded bg-transparent" /></label>
              <input className="field py-2 text-sm" type="number" title="Écart de prix (DH)" placeholder="± DH" value={v.priceDeltaCents / 100} onChange={(e) => setVariant(i, { priceDeltaCents: Math.round(Number(e.target.value) * 100) })} />
              <input className="field py-2 text-sm" type="number" min={0} title="Stock" placeholder="Stock" value={v.stock} onChange={(e) => setVariant(i, { stock: Number(e.target.value) })} />
              <button type="button" disabled={p.variants.length === 1} className="text-xs text-cream/45 hover:text-terracotta disabled:opacity-30"
                onClick={() => { setP((d) => ({ ...d, variants: d.variants.filter((_, k) => k !== i) })); setPreview(0); }}>
                Retirer
              </button>
            </div>
          ))}
        </fieldset>

        {error && <p role="alert" className="rounded-lg bg-terracotta/15 p-3 text-sm text-[#f0a393]">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">{saving ? "Enregistrement…" : initial ? "Enregistrer les modifications" : "Créer le produit"}</button>
          <button type="button" onClick={() => router.back()} className="btn-ghost">Annuler</button>
        </div>
      </div>

      <aside className="h-fit space-y-3 lg:sticky lg:top-24">
        <p className="label">Aperçu 3D en direct</p>
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-cream/10 bg-[#111d31]">
          {pv && <Viewer3D key={p.model3d} model3d={p.model3d} color={/^#[0-9a-f]{6}$/i.test(pv.color) ? pv.color : "#C8963E"} accent={/^#[0-9a-f]{6}$/i.test(pv.accent) ? pv.accent : "#1F6F5C"} />}
        </div>
        <p className="text-xs text-cream/45">Cliquez sur une variante pour la prévisualiser.</p>
      </aside>
    </form>
  );
}
