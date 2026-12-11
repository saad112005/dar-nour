"use client";
/**
 * Coquille des scènes 3D :
 * - chargement différé (next/dynamic, pas de SSR) : three.js n'alourdit pas le premier rendu
 * - loader pendant l'initialisation, fondu à l'apparition
 * - fallback SVG si WebGL est indisponible ou si la scène plante
 */
import dynamic from "next/dynamic";
import { Component, useState, useSyncExternalStore, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ProductIllustration } from "../ProductIllustration";

function SceneLoader({ label = "Allumage de la lanterne…" }: { label?: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="0 0 40 40" className="h-12 w-12 animate-spin-slow text-brass" aria-hidden>
          <path d="M20 2 L24 12 L35 9 L28 18 L38 24 L27 26 L28 37 L20 30 L12 37 L13 26 L2 24 L12 18 L5 9 L16 12 Z" fill="currentColor" />
        </svg>
        <span className="text-xs uppercase tracking-[0.25em] text-cream/60">{label}</span>
      </div>
    </div>
  );
}

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => <SceneLoader /> });
const ProductViewer = dynamic(() => import("./ProductViewer"), {
  ssr: false,
  loading: () => <SceneLoader label="Préparation de la pièce…" />,
});

// --- Détection WebGL (côté client uniquement) ---
let webglSupport: boolean | undefined;
function detectWebGL() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      webglSupport = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const noop = () => () => {};
function useWebGL(): boolean | null {
  return useSyncExternalStore(noop, detectWebGL, () => null);
}

class SceneBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[3D] scène désactivée, fallback image", error);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function Fallback({ model3d, color, accent, note }: { model3d: string; color: string; accent: string; note: string }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8">
      <ProductIllustration model3d={model3d} color={color} accent={accent} className="h-full max-h-[420px] w-auto" />
      <p className="text-xs text-cream/50">{note}</p>
    </div>
  );
}

function FadeIn({ ready, children }: { ready: boolean; children: ReactNode }) {
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 1.2, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}

export function Hero3D({ color, accent }: { color: string; accent: string }) {
  const webgl = useWebGL();
  const [ready, setReady] = useState(false);
  const fallback = <Fallback model3d="lantern" color={color} accent={accent} note="Aperçu 3D indisponible sur cet appareil" />;
  if (webgl === null) return <SceneLoader />;
  if (!webgl) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      {!ready && <SceneLoader />}
      <FadeIn ready={ready}>
        <HeroScene color={color} accent={accent} onReady={() => setReady(true)} />
      </FadeIn>
    </SceneBoundary>
  );
}

export function Viewer3D({ model3d, color, accent }: { model3d: string; color: string; accent: string }) {
  const webgl = useWebGL();
  const [ready, setReady] = useState(false);
  const fallback = <Fallback model3d={model3d} color={color} accent={accent} note="Viewer 3D indisponible : WebGL n'est pas activé" />;
  if (webgl === null) return <SceneLoader label="Préparation de la pièce…" />;
  if (!webgl) return fallback;
  return (
    <SceneBoundary fallback={fallback}>
      {!ready && <SceneLoader label="Préparation de la pièce…" />}
      <FadeIn ready={ready}>
        <ProductViewer model3d={model3d} color={color} accent={accent} onReady={() => setReady(true)} />
      </FadeIn>
    </SceneBoundary>
  );
}
