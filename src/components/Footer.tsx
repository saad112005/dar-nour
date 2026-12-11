import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-cream/10 bg-night-2/60">
      <div className="divider-stars opacity-60" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
            Dar Nour réunit des artisans de Fès, Safi et de l&apos;Atlas. Chaque pièce est façonnée à la main, et
            vous pouvez la découvrir sous tous ses angles en 3D avant de la recevoir chez vous.
          </p>
        </div>
        <div>
          <h3 className="label">Boutique</h3>
          <ul className="space-y-2 text-sm text-cream/70">
            <li><Link className="hover:text-brass-light" href="/boutique?category=luminaires">Luminaires</Link></li>
            <li><Link className="hover:text-brass-light" href="/boutique?category=art-de-la-table">Art de la table</Link></li>
            <li><Link className="hover:text-brass-light" href="/boutique?category=ceramique">Céramique</Link></li>
            <li><Link className="hover:text-brass-light" href="/boutique?category=deco-textile">Déco &amp; textile</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="label">Maison</h3>
          <ul className="space-y-2 text-sm text-cream/70">
            <li><Link className="hover:text-brass-light" href="/#savoir-faire">Savoir-faire</Link></li>
            <li><Link className="hover:text-brass-light" href="/compte">Mon compte</Link></li>
            <li>Livraison offerte dès 1 000 DH</li>
            <li>Médina de Fès, Maroc</li>
          </ul>
        </div>
      </div>
      <p className="pb-8 text-center text-xs text-cream/40">
        © 2026 Dar Nour — projet de démonstration (paiement simulé). Modèles 3D générés en code avec Three.js.
      </p>
    </footer>
  );
}
