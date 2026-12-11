import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { getSessionUser } from "@/lib/session";

async function AdminGuard({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/connexion?callbackUrl=/admin");
  if (user.role !== "ADMIN") redirect("/compte");
  return <>{children}</>;
}

const nav = [
  { href: "/admin", label: "Vue d'ensemble" },
  { href: "/admin/produits", label: "Produits" },
  { href: "/admin/commandes", label: "Commandes" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <p className="label text-brass">Administration</p>
          <h1 className="font-serif text-4xl">Tableau de bord</h1>
        </div>
        <nav className="flex gap-2" aria-label="Navigation admin">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full border border-cream/15 px-4 py-2 text-sm text-cream/80 transition hover:border-brass hover:text-brass-light">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-night-2" />}>
        <AdminGuard>{children}</AdminGuard>
      </Suspense>
    </div>
  );
}
