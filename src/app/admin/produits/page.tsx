import { requireAdminPage } from "@/lib/session";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { ProductIllustration } from "@/components/ProductIllustration";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export default async function AdminProducts() {
  await requireAdminPage("/admin/produits");
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { category: { select: { name: true } }, variants: true },
  });
  return (
    <section>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-serif text-2xl">Produits <span className="text-base text-cream/45">({products.length})</span></h2>
        <Link href="/admin/produits/nouveau" className="btn-primary">+ Nouveau produit</Link>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-cream/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-night-2 text-xs uppercase tracking-wider text-cream/50">
            <tr>
              <th className="px-4 py-3">Produit</th>
              <th className="px-4 py-3">Catégorie</th>
              <th className="px-4 py-3 text-right">Prix</th>
              <th className="px-4 py-3 text-right">Stock</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream/10">
            {products.map((p) => {
              const stock = p.variants.reduce((n, v) => n + v.stock, 0);
              const v = p.variants[0];
              return (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {v && <ProductIllustration model3d={p.model3d} color={v.color} accent={v.accent} glow={false} className="h-11 w-11 shrink-0" />}
                      <div>
                        <p className="font-medium">{p.name}</p>
                        <p className="text-xs text-cream/45">{p.variants.length} variante(s) · /{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-cream/70">{p.category.name}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{formatPrice(p.priceCents)}</td>
                  <td className={`px-4 py-3 text-right tabular-nums ${stock <= 5 ? "text-terracotta" : ""}`}>{stock}</td>
                  <td className="px-4 py-3 text-xs">
                    {p.published ? <span className="text-[#7fd3b8]">Publié</span> : <span className="text-cream/45">Brouillon</span>}
                    {p.featured && <span className="ml-2 text-brass-light">★</span>}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-4">
                      <Link href={`/admin/produits/${p.id}`} className="text-xs text-brass-light hover:underline">Modifier</Link>
                      <DeleteProductButton id={p.id} name={p.name} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
