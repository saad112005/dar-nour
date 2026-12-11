"use client";
/**
 * Textures procédurales dessinées sur <canvas> (aucun fichier à télécharger) :
 * motifs ajourés, émaux peints, broderies, gravures au burin.
 */
import * as THREE from "three";

type Ctx = CanvasRenderingContext2D;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTexture(c: HTMLCanvasElement, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Étoile à huit branches (khatam) centrée en (cx, cy). */
function star8(ctx: Ctx, cx: number, cy: number, r: number, inner = 0.765) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * inner;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function diamond(ctx: Ctx, cx: number, cy: number, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - h);
  ctx.lineTo(cx + w, cy);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w, cy);
  ctx.closePath();
}

function speckle(ctx: Ctx, w: number, h: number, amount: number, seed = 7) {
  const rnd = mulberry32(seed);
  for (let i = 0; i < amount; i++) {
    ctx.fillStyle = rnd() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";
    const s = 1 + rnd() * 3;
    ctx.fillRect(rnd() * w, rnd() * h, s, s);
  }
}

/**
 * Masque d'opacité de la lanterne : blanc = métal, noir = ajour.
 * Utilisé comme alphaMap (alphaTest) sur le corps ET sur le matériau d'ombre :
 * la lumière intérieure passe par les ajours et projette les étoiles sur les murs.
 */
export function lanternAlphaMap(columns = 12) {
  const W = 1024;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#000";
  const cw = W / columns;
  const top = H * 0.1;
  const bottom = H * 0.9;
  const rows = 5;
  const rh = (bottom - top) / rows;
  for (let row = 0; row < rows; row++) {
    const cy = top + rh * (row + 0.5);
    for (let col = 0; col < columns; col++) {
      const offset = row % 2 === 0 ? 0 : cw / 2;
      const cx = col * cw + cw / 2 + offset;
      if (row % 2 === 0) {
        star8(ctx, cx, cy, Math.min(cw, rh) * 0.34);
        ctx.fill();
      } else {
        diamond(ctx, cx, cy, cw * 0.16, rh * 0.32);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx - cw / 2, cy, Math.min(cw, rh) * 0.07, 0, Math.PI * 2);
        ctx.fill();
        // raccord horizontal (u = 0 ↔ u = 1)
        if (col === 0) {
          diamond(ctx, cx + W, cy, cw * 0.16, rh * 0.32);
          ctx.fill();
        }
      }
    }
  }
  // Petits points de ciselure sur les bandes pleines
  for (let col = 0; col < columns * 2; col++) {
    const cx = (col + 0.5) * (cw / 2);
    for (const y of [top * 0.55, H - top * 0.55]) {
      ctx.beginPath();
      ctx.arc(cx, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return toTexture(c, false);
}

/** Relief martelé (bumpMap) pour le cuivre. */
export function hammeredBump(seed = 3) {
  const [c, ctx] = canvas(512, 256);
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 512, 256);
  const rnd = mulberry32(seed);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * 512;
    const y = rnd() * 256;
    const r = 6 + rnd() * 10;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(40,40,40,0.55)");
    g.addColorStop(1, "rgba(128,128,128,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c, false);
}

/** Gravure au burin (bumpMap) : arabesques en bandes, rosette sur un plateau. */
export function engravedBump(kind: "teapot" | "tray") {
  const W = 1024;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = "#9a9a9a";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#3a3a3a";
  ctx.fillStyle = "#3a3a3a";
  ctx.lineWidth = 3;
  const bands = kind === "tray" ? [0.06, 0.16, 0.27, 0.36] : [0.18, 0.42, 0.62];
  const segments = kind === "tray" ? 16 : 12;
  for (const b of bands) {
    const y = H * (1 - b);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let i = 0; i < bands.length - 1; i++) {
    const y0 = H * (1 - bands[i]);
    const y1 = H * (1 - bands[i + 1]);
    const mid = (y0 + y1) / 2;
    const n = segments * (i + 1);
    const sw = W / n;
    for (let s = 0; s < n; s++) {
      const cx = s * sw + sw / 2;
      ctx.beginPath();
      ctx.ellipse(cx, mid, sw * 0.38, Math.abs(y1 - y0) * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      star8(ctx, cx, mid, Math.min(sw, Math.abs(y1 - y0)) * 0.18);
      ctx.fill();
    }
  }
  return toTexture(c, false);
}

/** Émail peint à la main pour céramiques. */
export function paintedTexture(color: string, accent: string, style: string) {
  const W = 1024;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;

  const yAt = (v: number) => H * (1 - v); // v = 0 bas du profil, 1 haut

  if (style === "berber") {
    // Chevrons, losanges et points tracés au pigment
    const bands = [0.25, 0.48, 0.7];
    ctx.lineWidth = 6;
    for (const b of bands) {
      const y = yAt(b);
      ctx.beginPath();
      ctx.moveTo(0, y - 26);
      ctx.lineTo(W, y - 26);
      ctx.moveTo(0, y + 26);
      ctx.lineTo(W, y + 26);
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 32) {
      const zig = (x / 32) % 2 === 0 ? -18 : 18;
      ctx.lineTo(x, yAt(0.48) + zig);
    }
    ctx.stroke();
    for (let x = 16; x < W; x += 64) {
      diamond(ctx, x, yAt(0.25), 14, 18);
      ctx.fill();
      diamond(ctx, x + 32, yAt(0.7), 10, 16);
      ctx.fill();
    }
    for (let x = 8; x < W; x += 24) {
      ctx.beginPath();
      ctx.arc(x, yAt(0.84), 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "safi") {
    // Couvercle de tajine : anneaux, écailles et points
    ctx.lineWidth = 5;
    for (const b of [0.12, 0.3, 0.55, 0.78]) {
      ctx.beginPath();
      ctx.moveTo(0, yAt(b));
      ctx.lineTo(W, yAt(b));
      ctx.stroke();
    }
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath();
      ctx.arc(x + 24, yAt(0.3), 20, Math.PI, 0);
      ctx.stroke();
      star8(ctx, x + 24, yAt(0.43), 13);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 24, yAt(0.66), 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === "zellige") {
    // Mosaïque : étoiles et croix sur toute la surface
    const cell = 64;
    for (let y = 0; y < H + cell; y += cell) {
      for (let x = 0; x < W + cell; x += cell) {
        ctx.fillStyle = accent;
        star8(ctx, x, y, cell * 0.36);
        ctx.fill();
        ctx.fillStyle = "#F5EBDD";
        star8(ctx, x, y, cell * 0.16);
        ctx.fill();
        ctx.fillStyle = accent;
        diamond(ctx, x + cell / 2, y + cell / 2, cell * 0.12, cell * 0.12);
        ctx.fill();
      }
    }
  } else if (style === "fassia") {
    // Faïence bleue de Fès : rosaces et arcs au cobalt
    ctx.lineWidth = 4;
    for (const b of [0.15, 0.55, 0.82]) {
      ctx.beginPath();
      ctx.moveTo(0, yAt(b));
      ctx.lineTo(W, yAt(b));
      ctx.stroke();
    }
    for (let x = 0; x < W; x += 64) {
      ctx.beginPath();
      ctx.arc(x + 32, yAt(0.36), 26, 0, Math.PI * 2);
      ctx.stroke();
      star8(ctx, x + 32, yAt(0.36), 14);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 32, yAt(0.68), 22, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
    }
  } else if (style === "drip") {
    // Émail de Tamegroute : coulures et nuances
    const rnd = mulberry32(11);
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W;
      const w = 10 + rnd() * 30;
      const len = 60 + rnd() * 240;
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, accent);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, w, len);
    }
    ctx.globalAlpha = 1;
  } else {
    // "glaze" : émail uni + double filet
    ctx.lineWidth = 8;
    for (const b of [0.7, 0.74]) {
      ctx.beginPath();
      ctx.moveTo(0, yAt(b));
      ctx.lineTo(W, yAt(b));
      ctx.stroke();
    }
  }
  speckle(ctx, W, H, 2500);
  return toTexture(c);
}

/** Cuir brodé ou laine tissée pour les poufs. */
export function poufTexture(color: string, accent: string, woven: boolean) {
  const W = 1024;
  const H = 512;
  const [c, ctx] = canvas(W, H);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  if (woven) {
    // Trame de laine + rangées de losanges
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#000";
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = accent;
    ctx.lineWidth = 7;
    for (const v of [0.3, 0.5, 0.7]) {
      const y = H * (1 - v);
      for (let x = 0; x < W; x += 64) {
        diamond(ctx, x + 32, y, 26, 34);
        ctx.stroke();
        ctx.fillStyle = accent;
        diamond(ctx, x + 32, y, 7, 9);
        ctx.fill();
      }
    }
  } else {
    // Coutures verticales (8 panneaux) + broderie centrale
    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const x = (i / 8) * W;
      ctx.beginPath();
      ctx.moveTo(x, H * 0.08);
      ctx.lineTo(x, H * 0.92);
      ctx.stroke();
    }
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.lineWidth = 4;
    const mid = H * 0.5;
    for (let i = 0; i < 8; i++) {
      const cx = (i + 0.5) * (W / 8);
      ctx.beginPath();
      ctx.ellipse(cx, mid, 44, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      star8(ctx, cx, mid, 26);
      ctx.stroke();
      star8(ctx, cx, mid, 8);
      ctx.fill();
      for (const dy of [-95, 95]) {
        ctx.beginPath();
        ctx.arc(cx, mid + dy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.setLineDash([10, 8]);
    for (const y of [mid - 120, mid + 120]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  speckle(ctx, W, H, 4000, 5);
  return toTexture(c);
}
