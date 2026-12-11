"use client";
/**
 * Modèles 3D procéduraux (aucun .glb) : profils de révolution (LatheGeometry),
 * tubes pour becs et anses, textures dessinées sur canvas.
 * Les couleurs de variante sont interpolées en douceur à chaque frame.
 */
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  bowlProfile, lanternProfile, parseModel, poufProfile, tagineProfile,
  teapotProfile, trayProfile, vaseProfile, type Pt,
} from "./profiles";
import { engravedBump, hammeredBump, lanternAlphaMap, paintedTexture, poufTexture } from "./textures";

// ---------- Helpers ----------

/** Géométrie de révolution, ré-échantillonnée à pas constant pour des UV réguliers. */
function lathe(pts: Pt[], { segments = 96, samples = 72, smooth = true } = {}) {
  const v = pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0005), y));
  const points = smooth && v.length > 2 ? new THREE.SplineCurve(v).getSpacedPoints(samples) : v;
  const geo = new THREE.LatheGeometry(points, segments);
  geo.computeVertexNormals();
  return geo;
}

/** Libère les ressources GPU quand le composant est démonté. */
function useDispose(...items: { dispose: () => void }[]) {
  useEffect(() => () => items.forEach((i) => i.dispose()), items); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Interpole la couleur d'un matériau vers la couleur cible (transition de variante). */
function useLerpColor(material: THREE.Material & { color: THREE.Color }, hex: string, speed = 6) {
  const target = useMemo(() => new THREE.Color(hex), [hex]);
  useFrame((_, dt) => {
    material.color.lerp(target, 1 - Math.exp(-dt * speed));
  });
}

function metal(hex: string, roughness = 0.3) {
  return new THREE.MeshStandardMaterial({ color: hex, metalness: 1, roughness, envMapIntensity: 1.3 });
}

export type ModelProps = {
  model3d: string;
  color: string;
  accent: string;
  /** Lanterne : lumière intérieure allumée */
  lit?: boolean;
  /** Lanterne : suspendue à une chaîne */
  hanging?: boolean;
  /** Taille des ombres projetées par la lumière intérieure (0 = pas d'ombre) */
  shadowMapSize?: number;
  lightIntensity?: number;
};

export function ProductModel(props: ModelProps) {
  const { kind, style } = parseModel(props.model3d);
  switch (kind) {
    case "lantern": return <Lantern {...props} style={style} />;
    case "teapot": return <Teapot {...props} style={style} />;
    case "vase": return <Vase {...props} style={style} />;
    case "tagine": return <Tagine {...props} style={style} />;
    case "pouf": return <Pouf {...props} style={style} />;
    case "tray": return <Tray {...props} />;
    case "bowl": return <Bowl {...props} style={style} />;
  }
}

// ---------- Lanterne ----------

function Lantern({ color, accent, style, lit = true, hanging = false, shadowMapSize = 1024, lightIntensity = 3.2 }: ModelProps & { style: string }) {
  const { body, cap, base } = useMemo(() => lanternProfile(style), [style]);
  const columns = style === "small" ? 8 : 12;

  const alpha = useMemo(() => lanternAlphaMap(columns), [columns]);
  const bodyGeo = useMemo(() => lathe(body), [body]);
  const glassGeo = useMemo(() => lathe(body.map(([r, y]) => [r * 0.94, y] as const)), [body]);
  const capGeo = useMemo(() => lathe(cap, { samples: 40 }), [cap]);
  const baseGeo = useMemo(() => lathe(base, { samples: 30 }), [base]);

  const bodyMat = useMemo(() => {
    const m = metal(color, 0.34);
    m.alphaMap = alpha;
    m.alphaTest = 0.5;
    m.side = THREE.DoubleSide;
    return m;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const trimMat = useMemo(() => metal(color, 0.26), []); // eslint-disable-line react-hooks/exhaustive-deps
  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: accent, emissive: new THREE.Color(accent), emissiveIntensity: 0.45,
        transparent: true, opacity: 0.32, side: THREE.BackSide, depthWrite: false, roughness: 0.2,
      }),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );
  // Matériaux d'ombre : les ajours laissent passer la lumière
  const distanceMat = useMemo(() => new THREE.MeshDistanceMaterial({ alphaMap: alpha, alphaTest: 0.5 }), [alpha]);
  const depthMat = useMemo(
    () => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: alpha, alphaTest: 0.5 }),
    [alpha],
  );
  useDispose(alpha, bodyGeo, glassGeo, capGeo, baseGeo, bodyMat, trimMat, glassMat, distanceMat, depthMat);

  useLerpColor(bodyMat, color);
  useLerpColor(trimMat, color);
  useLerpColor(glassMat, accent);
  const emissiveTarget = useMemo(() => new THREE.Color(accent), [accent]);
  const light = useRef<THREE.PointLight>(null);
  const warm = useMemo(() => new THREE.Color("#ffb45c").lerp(new THREE.Color(accent), 0.3), [accent]);

  useFrame(({ clock }, dt) => {
    glassMat.emissive.lerp(emissiveTarget, 1 - Math.exp(-dt * 6));
    if (light.current) {
      light.current.color.lerp(warm, 1 - Math.exp(-dt * 4));
      // léger vacillement de flamme
      const t = clock.elapsedTime;
      light.current.intensity = lightIntensity * (1 + Math.sin(t * 7.3) * 0.025 + Math.sin(t * 13.1) * 0.02);
    }
  });

  const top = cap[cap.length - 1][1];
  const midY = body[Math.floor(body.length / 2)][1];

  return (
    <group>
      <mesh geometry={bodyGeo} material={bodyMat} castShadow receiveShadow customDistanceMaterial={distanceMat} customDepthMaterial={depthMat} />
      <mesh geometry={glassGeo} material={glassMat} />
      <mesh geometry={capGeo} material={trimMat} castShadow />
      <mesh geometry={baseGeo} material={trimMat} castShadow />
      {/* Fleuron et anneau */}
      <mesh position={[0, top + 0.04, 0]} material={trimMat} castShadow>
        <sphereGeometry args={[0.04, 24, 16]} />
      </mesh>
      <mesh position={[0, top + 0.11, 0]} material={trimMat} castShadow>
        <torusGeometry args={[0.045, 0.011, 12, 32]} />
      </mesh>
      {hanging && <Chain from={top + 0.16} material={trimMat} />}
      {/* Ampoule + lumière intérieure */}
      <mesh position={[0, midY, 0]}>
        <sphereGeometry args={[0.055, 24, 16]} />
        <meshBasicMaterial color={lit ? "#ffe2b0" : "#555"} toneMapped={false} />
      </mesh>
      {lit && (
        <pointLight
          ref={light}
          position={[0, midY, 0]}
          intensity={lightIntensity}
          distance={0}
          decay={1.6}
          castShadow={shadowMapSize > 0}
          shadow-mapSize-width={shadowMapSize}
          shadow-mapSize-height={shadowMapSize}
          shadow-bias={-0.003}
          shadow-radius={2}
          shadow-camera-near={0.05}
          shadow-camera-far={20}
        />
      )}
    </group>
  );
}

function Chain({ from, material }: { from: number; material: THREE.Material }) {
  const links = 14;
  return (
    <group>
      {Array.from({ length: links }, (_, i) => (
        <mesh key={i} position={[0, from + i * 0.075, 0]} rotation={[0, (i % 2) * (Math.PI / 2), 0]} material={material} castShadow>
          <torusGeometry args={[0.028, 0.008, 8, 20]} />
        </mesh>
      ))}
    </group>
  );
}

// ---------- Théière ----------

function Teapot({ color, style }: ModelProps & { style: string }) {
  const { body, lid } = useMemo(() => teapotProfile(style), [style]);
  const bodyGeo = useMemo(() => lathe(body), [body]);
  const lidGeo = useMemo(() => lathe(lid, { samples: 48 }), [lid]);
  const bump = useMemo(() => (style === "hammered" ? hammeredBump() : engravedBump("teapot")), [style]);
  const s = style === "hammered" ? 0.88 : 1;

  const spoutGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.26, 0.16 * s, 0),
      new THREE.Vector3(0.42, 0.3 * s, 0),
      new THREE.Vector3(0.53, 0.5 * s, 0),
      new THREE.Vector3(0.6, 0.66 * s, 0),
      new THREE.Vector3(0.66, 0.72 * s, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.034, 16, false);
  }, [s]);
  const handleGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 0.46 * s, 0),
      new THREE.Vector3(-0.47, 0.47 * s, 0),
      new THREE.Vector3(-0.55, 0.33 * s, 0),
      new THREE.Vector3(-0.48, 0.18 * s, 0),
      new THREE.Vector3(-0.33, 0.12 * s, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.026, 12, false);
  }, [s]);

  const mat = useMemo(() => {
    const m = metal(color, style === "hammered" ? 0.36 : 0.24);
    m.bumpMap = bump;
    m.bumpScale = style === "hammered" ? 1.2 : 0.8;
    return m;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const gripMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1d1712", roughness: 0.6 }), []);
  useDispose(bodyGeo, lidGeo, bump, spoutGeo, handleGeo, mat, gripMat);
  useLerpColor(mat, color);

  const lidTop = lid[lid.length - 1][1];
  return (
    <group>
      <mesh geometry={bodyGeo} material={mat} castShadow receiveShadow />
      <mesh geometry={lidGeo} material={mat} castShadow />
      <mesh geometry={spoutGeo} material={mat} castShadow />
      <mesh geometry={handleGeo} material={mat} castShadow />
      <mesh position={[0, lidTop + 0.02, 0]} material={mat} castShadow>
        <sphereGeometry args={[0.035, 20, 14]} />
      </mesh>
      {[0.42, 0.24].map((y) => (
        <mesh key={y} position={[-0.53, y * s, 0]} rotation={[Math.PI / 2, 0, 0.3]} material={gripMat}>
          <torusGeometry args={[0.03, 0.012, 8, 20]} />
        </mesh>
      ))}
    </group>
  );
}

// ---------- Céramiques ----------

function useCeramic(color: string, accent: string, style: string) {
  const map = useMemo(() => paintedTexture(color, accent, style), [color, accent, style]);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25, side: THREE.DoubleSide, envMapIntensity: 0.8,
      }),
    [map],
  );
  useEffect(() => () => { map.dispose(); mat.dispose(); }, [map, mat]);
  return mat;
}

function Vase({ color, accent, style }: ModelProps & { style: string }) {
  const profile = useMemo(() => vaseProfile(style), [style]);
  const geo = useMemo(() => lathe(profile), [profile]);
  const mat = useCeramic(color, accent, style === "amphora" ? "glaze" : "berber");
  const handleGeo = useMemo(() => {
    if (style !== "amphora") return null;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.11, 1.05, 0),
      new THREE.Vector3(0.24, 1.07, 0),
      new THREE.Vector3(0.3, 0.92, 0),
      new THREE.Vector3(0.25, 0.74, 0),
    ]);
    return new THREE.TubeGeometry(curve, 40, 0.026, 12, false);
  }, [style]);
  useEffect(() => () => { geo.dispose(); handleGeo?.dispose(); }, [geo, handleGeo]);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {handleGeo && (
        <>
          <mesh geometry={handleGeo} material={mat} castShadow />
          <mesh geometry={handleGeo} material={mat} rotation={[0, Math.PI, 0]} castShadow />
        </>
      )}
    </group>
  );
}

function Tagine({ color, accent, style }: ModelProps & { style: string }) {
  const { dish, lid } = useMemo(() => tagineProfile(style), [style]);
  const dishGeo = useMemo(() => lathe(dish, { samples: 40 }), [dish]);
  const lidGeo = useMemo(() => lathe(lid), [lid]);
  const lidMat = useCeramic(color, accent, style === "tall" ? "drip" : "safi");
  const dishMat = useCeramic(color, accent, "glaze");
  useDispose(dishGeo, lidGeo);
  return (
    <group>
      <mesh geometry={dishGeo} material={dishMat} castShadow receiveShadow />
      <mesh geometry={lidGeo} material={lidMat} castShadow />
    </group>
  );
}

function Bowl({ color, accent, style }: ModelProps & { style: string }) {
  const profile = useMemo(() => bowlProfile(style), [style]);
  const geo = useMemo(() => lathe(profile, { samples: 80 }), [profile]);
  const mat = useCeramic(color, accent, style === "plate" ? "fassia" : "zellige");
  useDispose(geo);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

// ---------- Pouf ----------

function Pouf({ color, accent, style }: ModelProps & { style: string }) {
  const profile = useMemo(() => poufProfile(style), [style]);
  const geo = useMemo(() => lathe(profile, { segments: 128 }), [profile]);
  const woven = style === "woven";
  const map = useMemo(() => poufTexture(color, accent, woven), [color, accent, woven]);
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ map, roughness: woven ? 0.95 : 0.62, sheen: woven ? 0.6 : 0.25, sheenColor: new THREE.Color("#ffffff") }),
    [map, woven],
  );
  useEffect(() => () => { map.dispose(); mat.dispose(); }, [map, mat]);
  useDispose(geo);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}

// ---------- Plateau ----------

function Tray({ color }: ModelProps) {
  const geo = useMemo(() => lathe(trayProfile, { segments: 128, samples: 90 }), []);
  const bump = useMemo(() => engravedBump("tray"), []);
  const mat = useMemo(() => {
    const m = metal(color, 0.27);
    m.bumpMap = bump;
    m.bumpScale = 1.1;
    m.side = THREE.DoubleSide;
    return m;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useDispose(geo, bump, mat);
  useLerpColor(mat, color);
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />;
}
