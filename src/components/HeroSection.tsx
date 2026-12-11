"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { Hero3D } from "./three/Scene3D";

const finishes = [
  { name: "Laiton doré", color: "#C8963E", accent: "#F2A93B" },
  { name: "Cuivre rouge", color: "#B5653A", accent: "#E0673C" },
  { name: "Argent vieilli", color: "#B9BBB6", accent: "#5B8FD6" },
];

export function HeroSection() {
  const [finish, setFinish] = useState(finishes[0]);

  return (
    <section className="relative isolate h-[calc(100dvh-4rem)] min-h-[600px] overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <Hero3D color={finish.color} accent={finish.accent} />
      </div>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/60 to-transparent md:via-night/30" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-night to-transparent" />

      <div className="pointer-events-none mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-14 sm:px-6 md:justify-center md:pb-0">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-xl"
        >
          <p className="mb-4 text-xs font-medium uppercase tracking-[0.35em] text-brass">Artisanat de Fès · fait main</p>
          <h1 className="text-balance font-serif text-5xl font-medium leading-[1.02] sm:text-6xl lg:text-7xl">
            La lumière des médinas, <em className="text-brass-light">chez vous.</em>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-cream/70 sm:text-lg">
            Lanternes ciselées, théières berrad, tajines peints à la main. Tournez chaque pièce en 3D, changez sa
            finition, puis recevez-la chez vous.
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            <Link href="/boutique" className="btn-primary">Explorer la boutique</Link>
            <Link href="/produit/lanterne-fanous-fes" className="btn-ghost">Voir la lanterne en 3D</Link>
          </div>
          <div className="pointer-events-auto mt-10 flex items-center gap-4">
            <span className="text-xs uppercase tracking-[0.2em] text-cream/50">Finition</span>
            <div className="flex gap-2" role="radiogroup" aria-label="Finition de la lanterne">
              {finishes.map((f) => (
                <button
                  key={f.name}
                  role="radio"
                  aria-checked={finish.name === f.name}
                  title={f.name}
                  onClick={() => setFinish(f)}
                  className={`h-8 w-8 rounded-full border-2 transition ${finish.name === f.name ? "scale-110 border-cream" : "border-transparent opacity-70 hover:opacity-100"}`}
                  style={{ background: `linear-gradient(135deg, ${f.color} 55%, ${f.accent} 55%)` }}
                />
              ))}
            </div>
            <span className="text-sm text-cream/70">{finish.name}</span>
          </div>
        </motion.div>
      </div>
      <p className="pointer-events-none absolute bottom-5 right-6 hidden text-xs uppercase tracking-[0.25em] text-cream/40 md:block">
        Bougez la souris ✦
      </p>
    </section>
  );
}
