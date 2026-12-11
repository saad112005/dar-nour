"use client";
/**
 * Viewer produit : OrbitControls (rotation, zoom), ombre de contact,
 * changement de variante en temps réel (couleurs interpolées).
 */
import { useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, ContactShadows, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { ProductModel } from "./models";
import { StudioEnvironment } from "./Lighting";
import { modelHeight, parseModel } from "./profiles";

type Props = { model3d: string; color: string; accent: string; onReady?: () => void };

export default function ProductViewer({ model3d, color, accent, onReady }: Props) {
  const [dpr, setDpr] = useState(1.5);
  const { kind } = parseModel(model3d);
  const h = modelHeight(model3d);
  const flat = kind === "tray" || kind === "bowl";
  const isLantern = kind === "lantern";

  // Cadrage selon la forme de l'objet
  const target: [number, number, number] = [0, flat ? 0.05 : h * (isLantern ? 0.38 : 0.45), 0];
  const distance = flat ? 2.3 : isLantern ? Math.max(2.4, h * 2.05) : Math.max(2.2, h * 2.6);
  const camera: [number, number, number] = flat ? [0, 1.5, distance * 0.75] : [0.4, h * 0.7, distance];

  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ position: camera, fov: 35 }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        onReady?.();
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />
      <AdaptiveDpr pixelated={false} />
      <color attach="background" args={["#111d31"]} />
      <ambientLight intensity={isLantern ? 0.25 : 0.4} />
      <spotLight position={[2.5, 4, 2.5]} angle={0.45} penumbra={0.8} intensity={isLantern ? 12 : 40} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0005} />
      <StudioEnvironment intensity={isLantern ? 0.7 : 1} />

      <ProductModel model3d={model3d} color={color} accent={accent} lit shadowMapSize={isLantern ? 1024 : 0} lightIntensity={1.6} />

      {/* Sol qui reçoit les étoiles projetées par la lanterne */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]} receiveShadow>
        <circleGeometry args={[3, 64]} />
        <meshStandardMaterial color="#16243b" roughness={0.95} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0]} opacity={0.6} scale={3} blur={2.2} far={1.2} resolution={512} />

      <OrbitControls
        makeDefault
        target={target}
        enablePan={false}
        minDistance={distance * 0.45}
        maxDistance={distance * 1.8}
        minPolarAngle={0.15}
        maxPolarAngle={Math.PI / 2.05}
        autoRotate
        autoRotateSpeed={0.9}
        enableDamping
      />
    </Canvas>
  );
}
