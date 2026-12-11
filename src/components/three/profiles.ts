/**
 * Profils de révolution (rayon, hauteur) partagés entre les modèles 3D (LatheGeometry)
 * et les illustrations SVG (fallback sans WebGL + vignettes du catalogue).
 * Aucune dépendance à three.js : utilisable côté serveur.
 */
export type ModelKind = "lantern" | "teapot" | "vase" | "tagine" | "pouf" | "tray" | "bowl";
export type Pt = readonly [number, number];

export function parseModel(model3d: string): { kind: ModelKind; style: string } {
  const [kind, style = "default"] = model3d.split(":");
  const known: ModelKind[] = ["lantern", "teapot", "vase", "tagine", "pouf", "tray", "bowl"];
  return { kind: (known.includes(kind as ModelKind) ? kind : "vase") as ModelKind, style };
}

const scale = (pts: Pt[], sx: number, sy: number): Pt[] => pts.map(([r, y]) => [r * sx, y * sy] as const);

// ---------- Lanterne ----------
const lanternBody: Pt[] = [
  [0.17, 0], [0.27, 0.06], [0.36, 0.19], [0.4, 0.36], [0.39, 0.52],
  [0.33, 0.69], [0.25, 0.82], [0.18, 0.92], [0.15, 1.0],
];
export function lanternProfile(style: string): { body: Pt[]; cap: Pt[]; base: Pt[] } {
  const body =
    style === "tall" ? scale(lanternBody, 0.82, 1.55)
      : style === "small" ? ([[0.2, 0], [0.23, 0.04], [0.24, 0.1], [0.24, 0.62], [0.22, 0.68], [0.19, 0.72]] as Pt[])
        : lanternBody;
  const top = body[body.length - 1];
  const r = top[0];
  const y = top[1];
  const cap: Pt[] = [
    [r + 0.02, y], [r + 0.03, y + 0.02], [r * 0.95, y + 0.06], [r * 0.7, y + 0.14],
    [r * 0.4, y + 0.22], [0.035, y + 0.3], [0.0, y + 0.31],
  ];
  const b0 = body[0][0];
  const base: Pt[] = [[0, -0.12], [0.04, -0.11], [0.06, -0.07], [b0 * 0.7, -0.03], [b0 + 0.02, 0], [b0, 0.01]];
  return { body, cap, base };
}

// ---------- Théière (berrad) ----------
export function teapotProfile(style: string): { body: Pt[]; lid: Pt[] } {
  const squat = style === "hammered" ? 0.88 : 1;
  const body: Pt[] = scale(
    [
      [0, 0], [0.2, 0], [0.22, 0.015], [0.29, 0.07], [0.35, 0.19], [0.365, 0.31],
      [0.33, 0.43], [0.25, 0.51], [0.18, 0.56], [0.165, 0.62], [0.2, 0.66],
    ],
    1, squat,
  );
  const y = body[body.length - 1][1];
  const lid: Pt[] = [
    [0.19, y], [0.18, y + 0.03], [0.15, y + 0.09], [0.09, y + 0.14], [0.04, y + 0.16],
    [0.035, y + 0.19], [0.06, y + 0.22], [0.045, y + 0.26], [0.0, y + 0.28],
  ];
  return { body, lid };
}

// ---------- Vase / jarre ----------
export function vaseProfile(style: string): Pt[] {
  if (style === "amphora") {
    return [
      [0, 0], [0.1, 0], [0.13, 0.03], [0.2, 0.15], [0.28, 0.38], [0.3, 0.52],
      [0.26, 0.7], [0.16, 0.86], [0.11, 0.98], [0.11, 1.1], [0.15, 1.18], [0.165, 1.2],
    ];
  }
  return [
    [0, 0], [0.17, 0], [0.21, 0.03], [0.31, 0.2], [0.36, 0.4], [0.33, 0.6],
    [0.22, 0.78], [0.15, 0.86], [0.145, 0.93], [0.18, 0.99], [0.19, 1.0],
  ];
}

// ---------- Tajine ----------
export function tagineProfile(style: string): { dish: Pt[]; lid: Pt[] } {
  const dish: Pt[] = [[0, 0], [0.4, 0], [0.44, 0.015], [0.52, 0.06], [0.57, 0.1], [0.58, 0.115]];
  const h = style === "tall" ? 1.18 : 1;
  const lid: Pt[] = [
    [0.49, 0.1], [0.47, 0.13], [0.4, 0.22 * h], [0.3, 0.36 * h], [0.2, 0.52 * h],
    [0.12, 0.68 * h], [0.08, 0.8 * h], [0.065, 0.86 * h], [0.1, 0.89 * h],
    [0.11, 0.92 * h], [0.075, 0.97 * h], [0.0, 0.985 * h],
  ];
  return { dish, lid };
}

// ---------- Pouf ----------
export function poufProfile(style: string): Pt[] {
  const h = style === "woven" ? 1.12 : 1;
  return scale(
    [
      [0, 0], [0.4, 0], [0.48, 0.02], [0.53, 0.08], [0.555, 0.17], [0.56, 0.25],
      [0.555, 0.33], [0.53, 0.42], [0.48, 0.48], [0.4, 0.5], [0, 0.5],
    ],
    1, h,
  );
}

// ---------- Plateau (seniya) ----------
export const trayProfile: Pt[] = [
  [0, 0.03], [0.55, 0.03], [0.6, 0.045], [0.64, 0.075], [0.66, 0.09], [0.665, 0.085],
  [0.65, 0.05], [0.6, 0.012], [0.5, 0], [0, 0],
];

// ---------- Bol / assiette ----------
export function bowlProfile(style: string): Pt[] {
  if (style === "plate") {
    return [
      [0, 0.018], [0.32, 0.018], [0.42, 0.05], [0.56, 0.085], [0.57, 0.08],
      [0.43, 0.035], [0.3, 0], [0.12, 0], [0, 0.005],
    ];
  }
  return [
    [0, 0.05], [0.2, 0.06], [0.3, 0.12], [0.38, 0.22], [0.42, 0.33], [0.44, 0.35],
    [0.45, 0.33], [0.42, 0.2], [0.33, 0.08], [0.17, 0.0], [0, 0.0],
  ];
}

/** Hauteur totale approximative du modèle (pour cadrer la caméra et les SVG). */
export function modelHeight(model3d: string): number {
  const { kind, style } = parseModel(model3d);
  switch (kind) {
    case "lantern": {
      const p = lanternProfile(style);
      return p.cap[p.cap.length - 1][1] + 0.4;
    }
    case "teapot": return 0.95;
    case "vase": return style === "amphora" ? 1.2 : 1.0;
    case "tagine": return style === "tall" ? 1.16 : 0.99;
    case "pouf": return style === "woven" ? 0.56 : 0.5;
    case "tray": return 0.1;
    case "bowl": return style === "plate" ? 0.09 : 0.35;
  }
}
