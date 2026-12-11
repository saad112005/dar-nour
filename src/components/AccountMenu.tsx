"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";
import { useCart } from "@/store/cart";

export function AccountMenu({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const clear = useCart((s) => s.clear);
  const setSynced = useCart((s) => s.setSynced);

  async function logout() {
    await signOut({ redirect: false });
    clear();
    setSynced(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="flex items-center gap-2 rounded-full border border-cream/15 py-1.5 pl-1.5 pr-3 text-sm text-cream/85 transition hover:border-brass"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brass font-semibold text-night">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-28 truncate sm:inline">{name}</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-cream/10 bg-night-2 py-1 shadow-2xl shadow-black/40">
          <Link role="menuitem" href="/compte" className="block px-4 py-2.5 text-sm hover:bg-night-3">
            Mes commandes
          </Link>
          {isAdmin && (
            <Link role="menuitem" href="/admin" className="block px-4 py-2.5 text-sm text-brass-light hover:bg-night-3">
              Tableau de bord admin
            </Link>
          )}
          <button role="menuitem" onClick={logout} className="block w-full px-4 py-2.5 text-left text-sm text-cream/70 hover:bg-night-3">
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}
