"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "./Logo";
import { useCart, cartTotals } from "@/store/cart";
import { useHydrated } from "@/lib/hooks";

const links = [
  { href: "/boutique", label: "Boutique" },
  { href: "/boutique?category=luminaires", label: "Luminaires" },
  { href: "/boutique?category=ceramique", label: "Céramique" },
  { href: "/#savoir-faire", label: "Savoir-faire" },
];

function CartButton() {
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const { count } = cartTotals(items);
  return (
    <button
      onClick={() => setOpen(true)}
      className="relative rounded-full p-2 text-cream/85 transition hover:text-brass-light"
      aria-label={`Ouvrir le panier (${hydrated ? count : 0} article${count > 1 ? "s" : ""})`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {hydrated && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brass px-1 text-[11px] font-bold text-night">
          {count}
        </span>
      )}
    </button>
  );
}

export function Header({ account }: { account: ReactNode }) {
  const [menu, setMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-cream/10 bg-night/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <button className="rounded-full p-2 md:hidden" onClick={() => setMenu((m) => !m)} aria-label="Menu" aria-expanded={menu}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              {menu ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <Link href="/" aria-label="Dar Nour — accueil">
            <Logo />
          </Link>
        </div>
        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm tracking-wide text-cream/80 transition hover:text-brass-light"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          {account}
          <CartButton />
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-cream/10 md:hidden"
            aria-label="Navigation mobile"
          >
            <ul className="flex flex-col px-4 py-3">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setMenu(false)} className="block py-3 font-serif text-xl text-cream/90">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
