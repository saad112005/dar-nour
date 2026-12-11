import { requireAdminPage } from "@/lib/session";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { OrdersTable } from "@/components/admin/OrdersTable";

export default async function AdminHome() {
  await requireAdminPage("/admin");
  const [productCount, orderCount, revenue, lowStock, recent] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.order.aggregate({ _sum: { totalCents: true }, where: { status: { not: "CANCELLED" } } }),
    prisma.variant.findMany({ where: { stock: { lte: 5 } }, include: { product: { select: { name: true, id: true } } }, orderBy: { stock: "asc" }, take: 6 }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { user: { select: { name: true, email: true } }, items: { select: { productName: true, variantName: true, quantity: true } } } }),
  ]);

  const stats = [
    { label: "Chiffre d'affaires", value: formatPrice(revenue._sum.totalCents ?? 0) },
    { label: "Commandes", value: String(orderCount) },
    { label: "Produits", value: String(productCount) },
    { label: "Variantes en stock faible", value: String(lowStock.length) },
  ];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-cream/10 bg-night-2 p-5">
            <p className="text-xs uppercase tracking-wider text-cream/50">{s.label}</p>
            <p className="mt-2 font-serif text-3xl text-brass-light">{s.value}</p>
          </div>
        ))}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-2xl">Dernières commandes</h2>
          <Link href="/admin/commandes" className="text-sm text-brass-light hover:underline">Tout voir →</Link>
        </div>
        <OrdersTable orders={recent} />
      </section>

      <section>
        <h2 className="mb-4 font-serif text-2xl">Stock faible</h2>
        {lowStock.length === 0 ? (
          <p className="text-sm text-cream/55">Tous les stocks sont confortables.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {lowStock.map((v) => (
              <li key={v.id}>
                <Link href={`/admin/produits/${v.product.id}`} className="flex items-center justify-between rounded-xl border border-cream/10 bg-night-2 p-4 text-sm hover:border-brass/50">
                  <span>{v.product.name}<span className="block text-xs text-cream/45">{v.name}</span></span>
                  <span className={`font-semibold ${v.stock === 0 ? "text-terracotta" : "text-brass-light"}`}>{v.stock}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
