import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/session";
import { listUserOrders } from "@/lib/orders";
import { formatDate, formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { ProductIllustration } from "@/components/ProductIllustration";

export const metadata: Metadata = { title: "Mon compte" };

const statusColor: Record<string, string> = {
  PENDING: "bg-cream/10 text-cream/70",
  PAID: "bg-zellige/25 text-[#7fd3b8]",
  SHIPPED: "bg-brass/20 text-brass-light",
  DELIVERED: "bg-zellige/40 text-[#a5ecd5]",
  CANCELLED: "bg-terracotta/20 text-[#f0a393]",
};

async function Account() {
  const user = await getSessionUser();
  if (!user) redirect("/connexion?callbackUrl=/compte");
  const orders = await listUserOrders(user.id);

  return (
    <>
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-brass">Mon compte</p>
          <h1 className="font-serif text-5xl">Marhaba, {user.name}</h1>
          <p className="mt-2 text-sm text-cream/55">{user.email}</p>
        </div>
        {user.role === "ADMIN" && <Link href="/admin" className="btn-ghost">Tableau de bord admin →</Link>}
      </header>

      <h2 className="mb-5 font-serif text-3xl">Historique des commandes</h2>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-cream/15 p-12 text-center">
          <p className="text-cream/60">Aucune commande pour l&apos;instant.</p>
          <Link href="/boutique" className="btn-primary mt-5">Découvrir la boutique</Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-cream/10 bg-night-2 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm text-brass-light">#{o.id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-cream/50">{formatDate(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} article(s)</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor[o.status]}`}>{ORDER_STATUS_LABEL[o.status]}</span>
                  <span className="font-semibold tabular-nums">{formatPrice(o.totalCents)}</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {o.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-2 rounded-xl bg-night-3/60 py-1.5 pl-1.5 pr-3 text-xs">
                    {it.product && it.variant && (
                      <ProductIllustration model3d={it.product.model3d} color={it.variant.color} accent={it.variant.accent} glow={false} className="h-9 w-9" />
                    )}
                    {it.productName} × {it.quantity}
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-night-2" />}>
        <Account />
      </Suspense>
    </div>
  );
}
