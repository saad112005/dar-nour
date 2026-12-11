/**
 * Illustration SVG d'un produit, générée à partir des mêmes profils que la 3D.
 * Sert de vignette dans le catalogue (léger, net, aucune requête) et de
 * fallback quand WebGL n'est pas disponible.
 */
import {
  bowlProfile, lanternProfile, parseModel, poufProfile, tagineProfile,
  teapotProfile, vaseProfile, type Pt,
} from "./three/profiles";

type Props = { model3d: string; color: string; accent: string; className?: string; glow?: boolean };

const W = 200;
const H = 220;

/** Éclaircit (amt > 0) ou assombrit (amt < 0) une couleur hexadécimale. */
function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)),
  );
  return `#${ch.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

function silhouette(pts: Pt[], s: number, cx: number, base: number) {
  const right = pts.map(([r, y]) => `${(cx + r * s).toFixed(1)},${(base - y * s).toFixed(1)}`);
  const left = [...pts].reverse().map(([r, y]) => `${(cx - r * s).toFixed(1)},${(base - y * s).toFixed(1)}`);
  return `M${right.join(" L")} L${left.join(" L")} Z`;
}

export function ProductIllustration({ model3d, color, accent, className, glow = true }: Props) {
  const { kind, style } = parseModel(model3d);
  const id = `pi-${(model3d + color + accent).replace(/[^a-z0-9]/gi, "")}`;
  const cx = W / 2;
  const base = 196;

  const shapes: { d: string; fill: string }[] = [];
  const extras: React.ReactNode[] = [];
  const bodyFill = `url(#${id}-body)`;
  const patternFill = `url(#${id}-pat)`;

  if (kind === "lantern") {
    const p = lanternProfile(style);
    const top = p.cap[p.cap.length - 1][1];
    const s = 150 / (top + 0.15);
    shapes.push({ d: silhouette(p.base, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p.body, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p.body, s, cx, base), fill: patternFill });
    shapes.push({ d: silhouette(p.cap, s, cx, base), fill: bodyFill });
    extras.push(<circle key="f" cx={cx} cy={base - (top + 0.04) * s} r={0.04 * s} fill={bodyFill} />);
    extras.push(<line key="c" x1={cx} y1={0} x2={cx} y2={base - (top + 0.08) * s} stroke={color} strokeWidth={2} strokeDasharray="4 3" />);
  } else if (kind === "teapot") {
    const p = teapotProfile(style);
    const s = 150;
    const sq = style === "hammered" ? 0.88 : 1;
    extras.push(
      <path key="spout" d={`M${cx + 0.26 * s},${base - 0.16 * s * sq} Q${cx + 0.5 * s},${base - 0.32 * s * sq} ${cx + 0.66 * s},${base - 0.72 * s * sq}`} stroke={bodyFill} strokeWidth={9} fill="none" strokeLinecap="round" />,
      <path key="handle" d={`M${cx - 0.3 * s},${base - 0.46 * s * sq} C${cx - 0.6 * s},${base - 0.5 * s * sq} ${cx - 0.6 * s},${base - 0.1 * s * sq} ${cx - 0.33 * s},${base - 0.12 * s * sq}`} stroke={bodyFill} strokeWidth={7} fill="none" strokeLinecap="round" />,
    );
    shapes.push({ d: silhouette(p.body, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p.lid, s, cx, base), fill: bodyFill });
  } else if (kind === "vase") {
    const p = vaseProfile(style);
    const s = 175 / (p[p.length - 1][1] + 0.05);
    if (style === "amphora") {
      extras.push(
        <path key="h1" d={`M${cx + 0.11 * s},${base - 1.05 * s} Q${cx + 0.34 * s},${base - 1.02 * s} ${cx + 0.25 * s},${base - 0.74 * s}`} stroke={bodyFill} strokeWidth={6} fill="none" />,
        <path key="h2" d={`M${cx - 0.11 * s},${base - 1.05 * s} Q${cx - 0.34 * s},${base - 1.02 * s} ${cx - 0.25 * s},${base - 0.74 * s}`} stroke={bodyFill} strokeWidth={6} fill="none" />,
      );
    }
    shapes.push({ d: silhouette(p, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p, s, cx, base), fill: patternFill });
  } else if (kind === "tagine") {
    const p = tagineProfile(style);
    const s = 160;
    shapes.push({ d: silhouette(p.dish, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p.lid, s, cx, base), fill: bodyFill });
    shapes.push({ d: silhouette(p.lid, s, cx, base), fill: patternFill });
  } else if (kind === "pouf") {
    const p = poufProfile(style);
    const s = 150;
    shapes.push({ d: silhouette(p, s, cx, base - 20), fill: bodyFill });
    shapes.push({ d: silhouette(p, s, cx, base - 20), fill: patternFill });
  } else {
    // Plateau / bol / assiette : vue en perspective (ellipses)
    const isTray = kind === "tray";
    const isPlate = kind === "bowl" && style === "plate";
    const rx = isTray ? 88 : isPlate ? 84 : 78;
    if (kind === "bowl" && !isPlate) {
      const p = bowlProfile(style).slice(0, 6);
      const s = 170;
      shapes.push({ d: silhouette(p, s, cx, base - 30), fill: bodyFill });
      extras.push(<ellipse key="rim" cx={cx} cy={base - 30 - 0.35 * s} rx={0.44 * s} ry={22} fill={patternFill} stroke={color} strokeWidth={3} />);
    } else {
      extras.push(
        <ellipse key="under" cx={cx} cy={base - 52} rx={rx} ry={36} fill={bodyFill} />,
        <ellipse key="top" cx={cx} cy={base - 58} rx={rx - 4} ry={33} fill={patternFill} stroke={color} strokeWidth={4} />,
        <ellipse key="inner" cx={cx} cy={base - 58} rx={rx * 0.62} ry={20} fill="none" stroke={accent} strokeWidth={2} opacity={0.8} />,
      );
    }
  }

  const metallic = kind === "lantern" || kind === "teapot" || kind === "tray";

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Illustration du produit">
      <defs>
        <radialGradient id={`${id}-glow`} cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor={kind === "lantern" ? accent : color} stopOpacity={kind === "lantern" ? 0.55 : 0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-body`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={shade(color, -0.5)} />
          <stop offset="38%" stopColor={color} />
          <stop offset="50%" stopColor={metallic ? shade(color, 0.55) : shade(color, 0.18)} />
          <stop offset="64%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, -0.6)} />
        </linearGradient>
        <pattern id={`${id}-pat`} width="18" height="18" patternUnits="userSpaceOnUse">
          {kind === "lantern" ? (
            <path d="M9 2 L11 7 L16 9 L11 11 L9 16 L7 11 L2 9 L7 7 Z" fill={accent} opacity={0.95} />
          ) : kind === "pouf" ? (
            <path d="M9 3 L14 9 L9 15 L4 9 Z" fill="none" stroke={accent} strokeWidth={1.6} />
          ) : (
            <>
              <path d="M9 4 L10.5 7.5 L14 9 L10.5 10.5 L9 14 L7.5 10.5 L4 9 L7.5 7.5 Z" fill={accent} opacity={0.85} />
              <circle cx="0" cy="0" r="1.6" fill={accent} />
              <circle cx="18" cy="18" r="1.6" fill={accent} />
            </>
          )}
        </pattern>
      </defs>
      {glow && <ellipse cx={cx} cy={H * 0.55} rx={W * 0.48} ry={H * 0.45} fill={`url(#${id}-glow)`} />}
      <ellipse cx={cx} cy={base + 4} rx={62} ry={7} fill="#000" opacity={0.35} />
      {extras.filter((_, i) => i < 2 && (kind === "teapot" || kind === "vase"))}
      {shapes.map((s, i) => (
        <path key={i} d={s.d} fill={s.fill} />
      ))}
      {extras.filter((_, i) => !(i < 2 && (kind === "teapot" || kind === "vase")))}
    </svg>
  );
}
