"use client";
/**
 * Scène héro : une lanterne de Fès suspendue, allumée de l'intérieur.
 * Elle tourne lentement et se balance vers la souris ; ses ajours projettent
 * des étoiles sur le sol et le mur grâce à une ombre de lumière ponctuelle masquée.
 */
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { ProductModel } from "./models";
import { StudioEnvironment } from "./Lighting";

type Props = { color: string; accent: string; onReady?: () => void };

function Room() {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#3a4560", roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }),
    [],
  );
  return (
    <group>
      {/* Sol */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.35, 0]} receiveShadow material={mat}>
        <planeGeometry args={[30, 30]} />
      </mesh>
      {/* Mur du fond */}
      <mesh position={[0, 2, -2.6]} receiveShadow material={mat}>
        <planeGeometry args={[30, 12]} />
      </mesh>
    </group>
  );
}

function SwayingLantern({ color, accent, shadowMapSize }: { color: string; accent: string; shadowMapSize: number }) {
  const pivot = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-dt * 2.5);
    if (pivot.current) {
      // Balancement de pendule vers le pointeur
      const t = state.clock.elapsedTime;
      pivot.current.rotation.z = THREE.MathUtils.lerp(pivot.current.rotation.z, -pointer.x * 0.16 + Math.sin(t * 0.8) * 0.02, k);
      pivot.current.rotation.x = THREE.MathUtils.lerp(pivot.current.rotation.x, pointer.y * 0.12, k);
    }
    if (spin.current) spin.current.rotation.y += dt * 0.22;
  });

  return (
    // Le pivot est au plafond : la lanterne se balance comme un pendule
    <group ref={pivot} position={[0.9, 2.55, 0]}>
      <group ref={spin} position={[0, -2.55, 0]}>
        <group position={[0, -0.35, 0]} scale={1.15}>
          <ProductModel model3d="lantern" color={color} accent={accent} hanging lit shadowMapSize={shadowMapSize} lightIntensity={9} />
        </group>
      </group>
    </group>
  );
}

export default function HeroScene({ color, accent, onReady }: Props) {
  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
  const [dpr, setDpr] = useState(isMobile ? 1.25 : 1.75);

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: isMobile ? [0.9, 0.35, 5.6] : [0, 0.3, 4.6], fov: 38 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        onReady?.();
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(isMobile ? 1.5 : 2)} />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={["#0b1524"]} />
      <fog attach="fog" args={["#0b1524", 5, 12]} />
      <ambientLight intensity={0.05} color="#9fb3e0" />
      <hemisphereLight args={["#2b3c66", "#0b1524", 0.18]} />
      <StudioEnvironment intensity={0.9} />
      <Room />
      <SwayingLantern color={color} accent={accent} shadowMapSize={isMobile ? 512 : 1024} />
    </Canvas>
  );
}
