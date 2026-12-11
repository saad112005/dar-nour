import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSessionUser } from "@/lib/session";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Commande" };

async function Checkout() {
  const user = await getSessionUser();
  if (!user) redirect("/connexion?callbackUrl=/commande");
  return <CheckoutForm defaultName={user.name ?? ""} />;
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="mb-2 font-serif text-5xl">Finaliser la commande</h1>
      <p className="mb-10 text-cream/55">Livraison partout au Maroc en 3 à 5 jours.</p>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-night-2" />}>
        <Checkout />
      </Suspense>
    </div>
  );
}
