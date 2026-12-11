"use client";
import { Environment, Lightformer } from "@react-three/drei";

/**
 * Environnement procédural (aucun HDR à télécharger) : des panneaux lumineux
 * chauds et froids qui donnent des reflets riches au laiton et aux émaux.
 */
export function StudioEnvironment({ intensity = 1 }: { intensity?: number }) {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0b1424"]} />
      <Lightformer form="rect" intensity={2.2 * intensity} color="#ffd9a0" position={[0, 4, -2]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={1.6 * intensity} color="#ffe9c9" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 3, 1]} />
      <Lightformer form="rect" intensity={1.1 * intensity} color="#8fb4ff" position={[5, 1, -1]} rotation-y={-Math.PI / 2} scale={[4, 3, 1]} />
      <Lightformer form="ring" intensity={2.5 * intensity} color="#ffcf8a" position={[2, 2.5, 4]} scale={1.5} />
      <Lightformer form="rect" intensity={0.6 * intensity} color="#1f6f5c" position={[0, -2, 3]} rotation-x={-Math.PI / 2} scale={[6, 4, 1]} />
    </Environment>
  );
}
