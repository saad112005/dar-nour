"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { useCart, cartTotals } from "@/store/cart";
import { useHydrated } from "@/lib/hooks";
import { formatPrice, shippingFor } from "@/lib/format";
import { paymentSchema, shippingSchema } from "@/lib/validation";
import { ProductIllustration } from "./ProductIllustration";

type Errors = Record<string, string | undefined>;

function Field({ name, label, error, ...props }: { name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input name={name} className={`field ${error ? "border-terracotta" : ""}`} aria-invalid={!!error} aria-describedby={error ? `${name}-err` : undefined} {...props} />
      {error && <span id={`${name}-err`} className="mt-1 block text-xs text-terracotta">{error}</span>}
    </label>
  );
}

export function CheckoutForm({ defaultName }: { defaultName: string }) {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const hydrated = useHydrated();
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-2xl bg-night-2" />;

  const { subtotal } = cartTotals(items);
  const shipping = shippingFor(subtotal);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-cream/15 p-14 text-center">
        <p className="font-serif text-2xl">Votre panier est vide</p>
        <Link href="/boutique" className="btn-primary mt-6">Retour à la boutique</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const shippingRes = shippingSchema.safeParse(fd);
    const paymentRes = paymentSchema.safeParse(fd);
    const next: Errors = {};
    if (!shippingRes.success) Object.assign(next, Object.fromEntries(Object.entries(z.flattenError(shippingRes.error).fieldErrors).map(([k, v]) => [k, v?.[0]])));
    if (!paymentRes.success) Object.assign(next, Object.fromEntries(Object.entries(z.flattenError(paymentRes.error).fieldErrors).map(([k, v]) => [k, v?.[0]])));
    setErrors(next);
    if (!shippingRes.success || !paymentRes.success) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ variantId, quantity }) => ({ variantId, quantity })),
          shipping: shippingRes.data,
          payment: paymentRes.data,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          router.push("/connexion?callbackUrl=/commande");
          return;
        }
        setFormError(data?.error?.message ?? "La commande n'a pas pu être enregistrée");
        return;
      }
      clear();
      router.push(`/commande/confirmation/${data.order.id}`);
    } catch {
      setFormError("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="mb-2 font-serif text-2xl">1. Livraison</legend>
          <Field name="fullName" label="Nom complet" defaultValue={defaultName} autoComplete="name" error={errors.fullName} />
          <Field name="address" label="Adresse" placeholder="12 Derb Sidi Ahmed, Médina" autoComplete="street-address" error={errors.address} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="city" label="Ville" placeholder="Fès" autoComplete="address-level2" error={errors.city} />
            <Field name="phone" label="Téléphone" placeholder="0612345678" inputMode="tel" autoComplete="tel" error={errors.phone} />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="mb-1 font-serif text-2xl">2. Paiement</legend>
          <p className="rounded-xl border border-brass/30 bg-brass/10 p-4 text-sm text-cream/80">
            <strong className="text-brass-light">Paiement simulé.</strong> Utilisez la carte de test{" "}
            <code className="rounded bg-night px-1.5 py-0.5">4242 4242 4242 4242</code>, une date future et n&apos;importe quel CVC.
            La carte <code className="rounded bg-night px-1.5 py-0.5">4000 0000 0000 0002</code> simule un refus.
          </p>
          <Field name="cardName" label="Titulaire de la carte" autoComplete="off" error={errors.cardName} />
          <Field name="cardNumber" label="Numéro de carte" placeholder="4242 4242 4242 4242" inputMode="numeric" autoComplete="off" maxLength={19} error={errors.cardNumber} />
          <div className="grid grid-cols-2 gap-4">
            <Field name="expiry" label="Expiration" placeholder="12/28" autoComplete="off" maxLength={5} error={errors.expiry} />
            <Field name="cvc" label="CVC" placeholder="123" inputMode="numeric" autoComplete="off" maxLength={4} error={errors.cvc} />
          </div>
        </fieldset>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl border border-cream/10 bg-night-2 p-6 lg:sticky lg:top-24">
        <h2 className="font-serif text-2xl">Votre commande</h2>
        <ul className="space-y-3">
          {items.map((i) => (
            <li key={i.variantId} className="flex items-center gap-3 text-sm">
              <div className="h-14 w-14 shrink-0 rounded-lg bg-night-3">
                <ProductIllustration model3d={i.model3d} color={i.color} accent={i.accent} glow={false} className="h-full w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate">{i.productName}</p>
                <p className="truncate text-xs text-cream/50">{i.variantName} × {i.quantity}</p>
              </div>
              <span className="tabular-nums">{formatPrice(i.unitPriceCents * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-2 border-t border-cream/10 pt-4 text-sm">
          <div className="flex justify-between"><span className="text-cream/60">Sous-total</span><span className="tabular-nums">{formatPrice(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-cream/60">Livraison</span><span className="tabular-nums">{shipping === 0 ? "Offerte" : formatPrice(shipping)}</span></div>
          <div className="flex justify-between pt-2 text-lg font-semibold"><span>Total</span><span className="tabular-nums">{formatPrice(subtotal + shipping)}</span></div>
        </div>
        {formError && <p role="alert" className="rounded-lg bg-terracotta/15 p-3 text-sm text-[#f0a393]">{formError}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full py-4">
          {submitting ? "Paiement en cours…" : `Payer ${formatPrice(subtotal + shipping)}`}
        </button>
      </aside>
    </form>
  );
}
