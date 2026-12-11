"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-serif text-4xl">Une lanterne s&apos;est éteinte</h1>
      <p className="mt-3 text-cream/60">Une erreur est survenue en chargeant cette page. Réessayez dans un instant.</p>
      <button onClick={reset} className="btn-primary mt-8">Réessayer</button>
    </div>
  );
}
