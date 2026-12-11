import Link from "next/link";
import { ProductIllustration } from "@/components/ProductIllustration";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <ProductIllustration model3d="lantern:small" color="#8C6A3C" accent="#3a4d7a" className="h-48" />
      <h1 className="mt-6 font-serif text-5xl">Ruelle sans issue</h1>
      <p className="mt-3 text-cream/60">Comme dans la médina de Fès, il arrive qu&apos;on se perde. Cette page n&apos;existe pas.</p>
      <Link href="/" className="btn-primary mt-8">Retour à l&apos;accueil</Link>
    </div>
  );
}
