import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/session";
import { getUserOrder } from "@/lib/orders";
import { formatDate, formatPrice, ORDER_STATUS_LABEL } from "@/lib/format";
import { objectId } from "@/lib/validation";
import { ProductIllustration } from "@/components/ProductIllustration";

export const metadata: Metadata = { title: "Commande confirmée" };

type Params = Promise<{ id: string }>;

async function Confirmation({ params }: { params: Params }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect(`/connexion?callbackUrl=/commande/confirmation/${id}`);
  if (!objectId.safeParse(id).success) notFound();
  const order = await getUserOrder(user.id, id);
  if (!order) notFound();

  return (
    <div className="text-center">
      <svg viewBox="0 0 40 40" className="mx-auto h-16 w-16 text-brass" aria-hidden>
        <path d="M20 3 L24.2 10.1 L32 8 L29.9 15.8 L37 20 L29.9 24.2 L32 32 L24.2 29.9 L20 37 L15.8 29.9 L8 32 L10.1 24.2 L3 20 L10.1 15.8 L8 8 L15.8 10.1 Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M14 20.5 l4 4 l8-9" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <h1 className="mt-6 font-serif text-5xl">Choukran, {order.fullName.split(" ")[0]} !</h1>
      <p className="mt-3 text-cream/65">Votre commande est confirmée. Les artisans préparent votre colis avec soin.</p>
      <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-cream/10 bg-night-2 p-6 text-left">
        <div className="flex flex-wrap justify-between gap-2 border-b border-cream/10 pb-4 text-sm">
          <span>Commande <strong className="font-mono text-brass-light">#{order.id.slice(-8).toUpperCase()}</strong></span>
          <span className="text-cream/60">{formatDate(order.createdAt)} · {ORDER_STATUS_LABEL[order.status]}</span>
        </div>
        <ul className="divide-y divide-cream/10">
          {order.items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 py-3 text-sm">
              {it.product && it.variant && (
                <ProductIllustration model3d={it.product.model3d} color={it.variant.color} accent={it.variant.accent} glow={false} className="h-12 w-12 shrink-0" />
              )}
              <span className="flex-1">{it.productName} <span className="text-cream/50">· {it.variantName} × {it.quantity}</span></span>
              <span className="tabular-nums">{formatPrice(it.unitPriceCents * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-cream/10 pt-4 text-sm">
          <div className="flex justify-between text-cream/60"><span>Livraison</span><span>{order.shippingCents === 0 ? "Offerte" : formatPrice(order.shippingCents)}</span></div>
          <div className="flex justify-between text-lg font-semibold"><span>Total payé</span><span className="tabular-nums">{formatPrice(order.totalCents)}</span></div>
          <p className="pt-2 text-xs text-cream/45">Livraison : {order.address}, {order.city} · {order.paymentMethod}</p>
        </div>
      </div>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/compte" className="btn-ghost">Mes commandes</Link>
        <Link href="/boutique" className="btn-primary">Continuer mes achats</Link>
      </div>
    </div>
  );
}

export default function ConfirmationPage({ params }: { params: Params }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-night-2" />}>
        <Confirmation params={params} />
      </Suspense>
    </div>
  );
}
