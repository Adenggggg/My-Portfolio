import { createContext, useContext, useId, type ReactNode, type SVGProps } from "react";
import type { HolidayTheme } from "~/data/holidays";
import { FOLD, NECKLINE, REGIONS, frontX, type Region } from "./regions";
import { SPRITE } from "./sprite";

/*
 * Holiday outfits for Adeng, drawn as an SVG layer over the original sprite in
 * its own 379 x 560 image space. Clothes are repainted inside traced regions
 * and his line art is drawn back on top, so the face, silhouette and
 * proportions never change. Props sit in his raised right fist.
 */

type Point = [number, number];
type Stop = [number, string];

const W = SPRITE.width;
const H = SPRITE.height;
/** Prop outlines, matched to the sprite's line art. */
const INK = "#1b1b21";
/** Where the raised right fist grips a stick. */
const GRIP: Point = [343, 249];
/** Props are drawn at a comfortable size, then enlarged around the fist to read at 80px. */
const PROP_SPACE = `translate(${GRIP[0]} ${GRIP[1]}) scale(1.3) translate(${-GRIP[0]} ${-GRIP[1]})`;
/** How far recolored fabric stops inside the traced edge. */
const EDGE = 1.6;

// ------------------------------------------------------------------ ids

const Scope = createContext("adeng");

function useRefs() {
  const scope = useContext(Scope);
  const id = (name: string) => `${scope}-${name}`;
  return { id, url: (name: string) => `url(#${id(name)})` };
}

// ------------------------------------------------------------------ geometry

const r1 = (n: number) => Math.round(n * 10) / 10;

function polar(cx: number, cy: number, r: number, deg: number): Point {
  const a = (deg * Math.PI) / 180;
  return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))];
}

/** Points of an n-pointed star, first point up (turned by `rotate` degrees). */
function star(cx: number, cy: number, outer: number, inner: number, rotate = 0, n = 5) {
  return Array.from({ length: n * 2 }, (_, i) =>
    polar(cx, cy, i % 2 ? inner : outer, rotate - 90 + (i * 180) / n).join(" ")
  ).join(" ");
}

/** A smooth path through the points (Catmull-Rom). */
function smooth(p: Point[]) {
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [p0, p1, p2, p3] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    const c1 = [r1(p1[0] + (p2[0] - p0[0]) / 6), r1(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [r1(p2[0] - (p3[0] - p1[0]) / 6), r1(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** The line moved sideways: a positive `d` moves a left-to-right line up. */
function shift(line: Point[], d: number): Point[] {
  return line.map(([x, y], i) => {
    const [x0, y0] = line[Math.max(0, i - 1)];
    const [x1, y1] = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(x1 - x0, y1 - y0) || 1;
    return [r1(x + (d * (y1 - y0)) / len), r1(y - (d * (x1 - x0)) / len)];
  });
}

/** Points every `step` units along a polyline. */
function along(line: Point[], step: number): Point[] {
  const out: Point[] = [];
  let t = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [[x0, y0], [x1, y1]] = [line[i], line[i + 1]];
    const len = Math.hypot(x1 - x0, y1 - y0);
    for (; t <= len; t += step) out.push([r1(x0 + ((x1 - x0) * t) / len), r1(y0 + ((y1 - y0) * t) / len)]);
    t -= len;
  }
  return out;
}

/** A band hugging the neckline, `depth` units deep: collars and scarves. */
function neckBand(depth: number, lift = 2) {
  const top = NECKLINE.map(([x, y]): Point => [x, y - lift]);
  const bottom = NECKLINE.map(([x, y]): Point => [x, y + depth]).reverse();
  return `${smooth(top)} L${bottom[0][0]} ${bottom[0][1]}${smooth(bottom).replace(/^M[^C]*/, " ")}Z`;
}

const at = (y: number): Point => [r1(frontX(y)), y];

// ------------------------------------------------------------------ color ramps

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** feComponentTransfer tables that map the sprite's brightness onto a color ramp. */
function ramp(stops: Stop[], steps = 48) {
  const rgb = stops.map(([t, hex]) => [t, ...channels(hex)]);
  const out: number[][] = [[], [], []];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const k = rgb.findIndex(([s]) => s >= t);
    const hi = k === -1 ? rgb.length - 1 : k;
    const [a, b] = [rgb[Math.max(0, hi - 1)], rgb[hi]];
    const mix = b[0] === a[0] ? 1 : Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
    for (let c = 0; c < 3; c++) out[c].push(Math.round((a[c + 1] + (b[c + 1] - a[c + 1]) * mix) * 1000) / 1000);
  }
  return out.map((v) => v.join(" "));
}

// Sprite brightness: line art sits below ~0.09, the black fabric at 0.15-0.2,
// highlights above that and white details near 1.
const RAMPS: Record<"santa" | "blue" | "red" | "gold" | "white", Stop[]> = {
  // Folds keep their shading; the white beanie logo melts into the red.
  santa: [[0, "#1a0306"], [0.08, "#2e060b"], [0.13, "#8e0f1f"], [0.18, "#c8102e"], [0.28, "#dc2a41"], [0.42, "#c8102e"], [1, "#c8102e"]],
  blue: [[0, "#030a1c"], [0.08, "#06163d"], [0.13, "#0a2f86"], [0.18, "#0038a8"], [0.27, "#2261d2"], [0.45, "#7fa2ea"], [0.75, "#e3ebfc"], [1, "#ffffff"]],
  red: [[0, "#1c0306"], [0.08, "#3a060d"], [0.13, "#a00d20"], [0.18, "#ce1126"], [0.27, "#e63a4d"], [0.45, "#f38d99"], [0.75, "#fde3e6"], [1, "#ffffff"]],
  gold: [[0, "#1a1204"], [0.08, "#3d2b06"], [0.15, "#b8860b"], [0.21, "#e9b949"], [0.3, "#f8d976"], [0.6, "#fff3c4"], [1, "#fffbe8"]],
  white: [[0, "#1d1d22"], [0.08, "#34343b"], [0.12, "#c5c5c9"], [0.16, "#f1f1ee"], [0.3, "#ffffff"], [1, "#ffffff"]],
};

// ------------------------------------------------------------------ building blocks

function Sprite(props: SVGProps<SVGImageElement>) {
  return <image href={SPRITE.src} width={W} height={H} preserveAspectRatio="none" {...props} />;
}

function SharedDefs() {
  const { id } = useRefs();
  return (
    <defs>
      {/* Line art only: the sprite's dark outlines and fold shadows, everything else clear. */}
      <filter id={id("ink")} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 .08  0 0 0 0 .08  0 0 0 0 .1  -3.87 -13.02 -1.31 0 2.27" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
      {/* Logos stay out of the redrawn line art: the two jacket badges and the beanie crest. */}
      <mask id={id("plain")} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <rect width={W} height={H} fill="#fff" />
        <path d="M144 343 184 340 185 368 145 371Z M223 320 265 315 266 343 224 347Z M106 72 163 66 172 135 114 139Z" fill="#000" />
        <path d="M133 339 158 320 M234 304 264 304" stroke="#000" strokeWidth={9} strokeLinecap="round" />
      </mask>
      {/* A white sticker border around props, only where they leave the sprite. */}
      <filter
        id={id("sticker")}
        filterUnits="userSpaceOnUse"
        x="-80"
        y="-140"
        width="560"
        height="800"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="spread" />
        <feComponentTransfer in="spread" result="edge">
          <feFuncA type="linear" slope="14" intercept="-0.8" />
        </feComponentTransfer>
        <feFlood floodColor="#fff" />
        <feComposite in2="edge" operator="in" result="border" />
        <feImage href={SPRITE.src} x="0" y="0" width={W} height={H} preserveAspectRatio="none" result="sprite" />
        <feComposite in="border" in2="sprite" operator="out" result="outside" />
        <feMerge>
          <feMergeNode in="outside" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <clipPath id={id("hand")}>
        <path d={REGIONS.handR} />
      </clipPath>
    </defs>
  );
}

/**
 * Limits the children to body regions. `inset` pulls the edge that far inside
 * the traced outline, so new color never bleeds past Adeng's line art.
 */
function Clip({ regions, name, inset = 0, children }: { regions: Region[]; name?: string; inset?: number; children: ReactNode }) {
  const { id, url } = useRefs();
  const key = `clip-${name ?? regions.join("-")}`;
  if (inset > 0) {
    return (
      <>
        <mask id={id(key)} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
          {regions.map((r) => (
            <path key={r} d={REGIONS[r]} fill="#fff" />
          ))}
          {regions.map((r) => (
            <path key={`edge-${r}`} d={REGIONS[r]} fill="none" stroke="#000" strokeWidth={inset * 2} strokeLinejoin="round" />
          ))}
        </mask>
        <g mask={url(key)}>{children}</g>
      </>
    );
  }
  return (
    <>
      <clipPath id={id(key)}>
        {regions.map((r) => (
          <path key={r} d={REGIONS[r]} />
        ))}
      </clipPath>
      <g clipPath={url(key)}>{children}</g>
    </>
  );
}

/** New fabric over the regions, with Adeng's line art and folds drawn back on top. */
function Garment({ regions, fill, name, children }: { regions: Region[]; fill: string; name?: string; children?: ReactNode }) {
  const { url } = useRefs();
  return (
    <>
      <Clip regions={regions} name={name} inset={EDGE}>
        <rect x="-4" y="-4" width={W + 8} height={H + 8} fill={fill} />
        {children}
        <Sprite filter={url("ink")} mask={url("plain")} />
      </Clip>
      <Clip regions={regions} name={`${name ?? regions.join("-")}-edge`}>
        <g fill="none" stroke={INK} strokeWidth={4.4} strokeLinejoin="round">
          {regions.map((r) => (
            <path key={r} d={REGIONS[r]} />
          ))}
        </g>
      </Clip>
    </>
  );
}

/** Recolors the regions through a color ramp, keeping every shade and detail. */
function Recolor({ regions, stops, name }: { regions: Region[]; stops: Stop[]; name: string }) {
  const { id, url } = useRefs();
  const [r, g, b] = ramp(stops);
  return (
    <Clip regions={regions} name={name} inset={EDGE}>
      <filter id={id(`ramp-${name}`)} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix
          type="matrix"
          values=".2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  .2126 .7152 .0722 0 0  0 0 0 1 0"
        />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={r} />
          <feFuncG type="table" tableValues={g} />
          <feFuncB type="table" tableValues={b} />
        </feComponentTransfer>
      </filter>
      <Sprite filter={url(`ramp-${name}`)} />
    </Clip>
  );
}

/** Art that gets the sprite's white sticker border where it sticks out. */
function Sticker({ children, className }: { children: ReactNode; className?: string }) {
  const { url } = useRefs();
  return (
    <g filter={url("sticker")} className={className}>
      {children}
    </g>
  );
}

/** A prop in the raised right fist: drawn behind his fingers, which go back on top. */
function Held({ children }: { children: ReactNode }) {
  const { url } = useRefs();
  return (
    <>
      <Sticker>
        <g transform={PROP_SPACE}>{children}</g>
      </Sticker>
      <Sprite clipPath={url("hand")} />
    </>
  );
}

function Pole({ top, color = "#8d5b2c", knob }: { top: Point; color?: string; knob?: string }) {
  const [x, y] = top;
  return (
    <g strokeLinecap="round">
      <line x1={GRIP[0]} y1={GRIP[1]} x2={x} y2={y} stroke={INK} strokeWidth={8.5} />
      <line x1={GRIP[0]} y1={GRIP[1]} x2={x} y2={y} stroke={color} strokeWidth={4} />
      {knob && <circle cx={x} cy={y} r={5} fill={knob} stroke={INK} strokeWidth={3} />}
    </g>
  );
}

/** Soft light behind a glowing prop; not part of the sticker. */
function Glow({ cx, cy, r, color }: { cx: number; cy: number; r: number; color: string }) {
  const { id, url } = useRefs();
  return (
    <>
      <radialGradient id={id("glow")}>
        <stop offset="0" stopColor={color} stopOpacity="0.8" />
        <stop offset="0.45" stopColor={color} stopOpacity="0.35" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <g transform={PROP_SPACE}>
        <circle cx={cx} cy={cy} r={r} fill={url("glow")} className="adeng-glow" />
      </g>
    </>
  );
}

/** Puffy shapes (fur, pom-poms): one outline around the union of the circles. */
function Fluff({ circles, fill = "#fff", outline = 5 }: { circles: [number, number, number][]; fill?: string; outline?: number }) {
  return (
    <>
      {circles.map(([x, y, r], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={r} fill={INK} stroke={INK} strokeWidth={outline} />
      ))}
      {circles.map(([x, y, r], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
    </>
  );
}

function Sun({ cx, cy, r, color, rays = 8 }: { cx: number; cy: number; r: number; color: string; rays?: number }) {
  return (
    <g fill={color} stroke={color}>
      {Array.from({ length: rays }, (_, i) => {
        const [x1, y1] = polar(cx, cy, r * 1.2, (i * 360) / rays - 90);
        const [x2, y2] = polar(cx, cy, r * 2, (i * 360) / rays - 90);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={r * 0.5} strokeLinecap="round" />;
      })}
      <circle cx={cx} cy={cy} r={r} stroke="none" />
    </g>
  );
}

// ------------------------------------------------------------------ props

// The flag flies left from the pole, toward Adeng; the hoist follows the pole.
const FLAG = "M354.5 30 C334 22 310 40 288 31 L288 67 C310 76 334 58 352.5 66Z";

function PhFlag() {
  return (
    <>
      <Pole top={[355, 22]} knob="#f2c14e" />
      <g className="adeng-wave" style={{ transformOrigin: "354px 48px" }}>
        <path d="M354.5 30 C334 22 310 40 288 31 L288 49 C310 58 334 40 353.5 48Z" fill="#0038a8" />
        <path d="M353.5 48 C334 40 310 58 288 49 L288 67 C310 76 334 58 352.5 66Z" fill="#ce1126" />
        <path d="M354.5 30 323 48 352.5 66Z" fill="#fff" />
        <Sun cx={344} cy={48} r={3.6} color="#fcd116" />
        <polygon points={star(350.6, 35.5, 2.8, 1.2)} fill="#fcd116" />
        <polygon points={star(349.4, 60.5, 2.8, 1.2)} fill="#fcd116" />
        <polygon points={star(328.5, 48, 2.8, 1.2)} fill="#fcd116" />
        <path d={FLAG} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    </>
  );
}

/** Bonifacio's Katipunan flag: a white sun on red. */
function KatipunanFlag() {
  return (
    <>
      <Pole top={[355, 22]} knob="#f2c14e" />
      <g className="adeng-wave" style={{ transformOrigin: "354px 48px" }}>
        <path d={FLAG} fill="#c8102e" />
        <Sun cx={322} cy={48} r={6.5} color="#fff" />
        <path d={FLAG} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    </>
  );
}

function Parol() {
  return (
    <>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M333 134 q-8 12 -2 24 t-4 24" stroke={INK} strokeWidth={9} />
        <path d="M333 134 q-8 12 -2 24 t-4 24" stroke="#e63946" strokeWidth={4.5} />
        <path d="M372 127 q8 12 2 24 t4 24" stroke={INK} strokeWidth={9} />
        <path d="M372 127 q8 12 2 24 t4 24" stroke="#22a06b" strokeWidth={4.5} />
      </g>
      <Pole top={[350, 122]} />
      <polygon points={star(348, 104, 34, 15, -10)} fill="#f7c948" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={star(348, 104, 20, 8.5, -10)} fill="#e63946" />
      <circle cx={348} cy={104} r={5.5} fill="#fff6d5" stroke={INK} strokeWidth={2} />
    </>
  );
}

function PartyHat() {
  const { id, url } = useRefs();
  const cone = "M166 25 L214 -46 L237 31 Q201 44 166 25Z";
  return (
    <>
      <clipPath id={id("hat")}>
        <path d={cone} />
      </clipPath>
      <path d={cone} fill="#ec4899" />
      <g clipPath={url("hat")} fill="none" strokeLinecap="round">
        <path d="M158 12 Q203 31 246 13" stroke="#f7c948" strokeWidth={8} />
        <path d="M170 -15 Q207 0 242 -16" stroke="#f7c948" strokeWidth={6.5} />
        <g fill="#fff" stroke="none">
          <circle cx={200} cy={26} r={2.4} />
          <circle cx={219} cy={24} r={2.4} />
          <circle cx={207} cy={-3} r={2.2} />
          <circle cx={222} cy={-6} r={2.2} />
          <circle cx={213} cy={-28} r={2} />
        </g>
      </g>
      <path d={cone} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <Fluff circles={[[214, -49, 6], [207, -53, 4.5], [221, -53, 4.5], [214, -58, 4.5]]} fill="#f7c948" outline={4} />
    </>
  );
}

function Confetti() {
  const bits: [number, number, number, string][] = [
    [146, 14, -30, "#22d3ee"],
    [262, -4, 25, "#f7c948"],
    [150, -26, 40, "#a78bfa"],
    [268, -40, -20, "#ec4899"],
  ];
  return (
    <>
      {bits.map(([x, y, deg, color]) => (
        <rect key={`${x}`} x={x - 5} y={y - 3} width={10} height={6} rx={1.5} fill={color} stroke={INK} strokeWidth={2} transform={`rotate(${deg} ${x} ${y})`} />
      ))}
    </>
  );
}

/** A torotot, the paper horn of Filipino New Year's Eve. */
function Torotot() {
  const { id, url } = useRefs();
  const body = "M340 249.6 L345.2 131.8 L374.9 136.2 L346 250.4Z";
  // Bands across the horn, perpendicular to its axis.
  const bands: [Point, string][] = [
    [[347.3, 221], "#ec4899"],
    [[351.5, 192], "#22d3ee"],
    [[355.8, 163], "#ec4899"],
  ];
  return (
    <>
      <clipPath id={id("horn")}>
        <path d={body} />
      </clipPath>
      <path d={body} fill="#f7c948" />
      <g clipPath={url("horn")}>
        {bands.map(([[x, y], color]) => (
          <line key={y} x1={x - 20} y1={y - 2.9} x2={x + 20} y2={y + 2.9} stroke={color} strokeWidth={9} />
        ))}
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <g stroke="#f7c948" strokeWidth={2.5} strokeLinecap="round">
        {[-60, -35, -10, 15, 40, 190, 215, 240].map((deg) => {
          const [x1, y1] = polar(360, 134, 14, deg);
          const [x2, y2] = polar(360, 134, 22, deg);
          return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} />;
        })}
      </g>
      <ellipse cx={360} cy={134} rx={15} ry={5} transform="rotate(8.3 360 134)" fill="#7a1f4b" stroke={INK} strokeWidth={3} />
    </>
  );
}

function Lantern() {
  return (
    <>
      <Pole top={[352, 104]} />
      <line x1={352} y1={104} x2={351} y2={121} stroke={INK} strokeWidth={2.5} />
      <path d="M351 180 v8" stroke="#f2c14e" strokeWidth={3} />
      <path d="M345.5 187 h11 l2.5 20 h-16z" fill="#e63946" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      <ellipse cx={351} cy={150} rx={27} ry={24} fill="#d62828" stroke={INK} strokeWidth={4} />
      <g fill="none" stroke="#9d0208" strokeWidth={2}>
        <path d="M351 127 C336 136 336 164 351 173" />
        <path d="M351 127 C366 136 366 164 351 173" />
        <path d="M351 127 V173" />
      </g>
      <ellipse cx={340} cy={142} rx={4.5} ry={9} fill="#fff" opacity={0.3} />
      <rect x={339} y={120} width={24} height={8} rx={2} fill="#f2c14e" stroke={INK} strokeWidth={2.5} />
      <rect x={339} y={172} width={24} height={8} rx={2} fill="#f2c14e" stroke={INK} strokeWidth={2.5} />
    </>
  );
}

/** A fanous, the lantern of Ramadan and Eid, topped with a crescent. */
function Fanous() {
  return (
    <>
      <Pole top={[349, 186]} />
      <path d="M336 180 h26 l-4 9 h-18z" fill="#d99a1e" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M335 180 L363 180 L368 152 L362 127 L336 127 L330 152Z" fill="#d99a1e" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M338 176 L346 176 L345 131 L339 131 L335 152Z" fill="#2bb3a3" />
      <path d="M349 176 L352 176 L352 131 L349 131Z" fill="#f7c948" />
      <path d="M355 176 L360 176 L364 152 L359 131 L353 131Z" fill="#2bb3a3" />
      <path d="M333 152 H365" stroke="#d99a1e" strokeWidth={3} />
      <path d="M334 127 Q349 100 364 127Z" fill="#e9b949" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <line x1={349} y1={106} x2={349} y2={95} stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path d="M353 74 A9 9 0 1 0 353 92 A7 7 0 1 1 353 74Z" fill="#f7c948" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    </>
  );
}

function Candle() {
  return (
    <>
      <rect x={335} y={172} width={17} height={82} rx={3} fill="#f7f3e8" stroke={INK} strokeWidth={3.5} />
      <path d="M336.8 176 h13.4 v5 q-1.5 7 -3 0 q-1.5 11 -3.2 0 q-1.6 6 -3.2 0 q-1.6 9 -4 0z" fill="#fffdf6" />
      <line x1={343.5} y1={173} x2={343.5} y2={164} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      <g className="adeng-flicker" style={{ transformOrigin: "343.5px 166px" }}>
        <path d="M343.5 128 C353 144 353 159 343.5 166 C334 159 334 144 343.5 128Z" fill="#ff9f1c" stroke={INK} strokeWidth={2} />
        <path d="M343.5 142 C348 150 348 158 343.5 162 C339 158 339 150 343.5 142Z" fill="#ffe066" />
      </g>
    </>
  );
}

/** Palaspas: a woven palm, braided body with fronds fanning out on top. */
function Palaspas() {
  const { id, url } = useRefs();
  const body = "M343 246 C333 214 332 160 351 116 C362 160 360 214 347 246Z";
  return (
    <>
      <g fill="none" strokeLinecap="round">
        {[
          "M351 118 Q330 96 318 70",
          "M351 118 Q338 86 334 52",
          "M351 118 Q352 82 356 46",
          "M351 118 Q366 88 376 60",
        ].map((d) => (
          <g key={d}>
            <path d={d} stroke={INK} strokeWidth={9} />
            <path d={d} stroke="#c9d36a" strokeWidth={4.5} />
          </g>
        ))}
      </g>
      <clipPath id={id("palm")}>
        <path d={body} />
      </clipPath>
      <path d={body} fill="#e6df8e" />
      <g clipPath={url("palm")} stroke="#a9a043" strokeWidth={1.8}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
          <g key={i}>
            <line x1={320} y1={120 + i * 13} x2={375} y2={150 + i * 13} />
            <line x1={320} y1={150 + i * 13} x2={375} y2={120 + i * 13} />
          </g>
        ))}
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    </>
  );
}

function Flower({ cx, cy, r, petals, center }: { cx: number; cy: number; r: number; petals: string; center: string }) {
  return (
    <g stroke={INK} strokeWidth={2}>
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = polar(cx, cy, r * 0.62, i * 45);
        return <ellipse key={i} cx={x} cy={y} rx={r * 0.5} ry={r * 0.3} transform={`rotate(${i * 45} ${x} ${y})`} fill={petals} />;
      })}
      <circle cx={cx} cy={cy} r={r * 0.36} fill={center} />
    </g>
  );
}

/** Flowers, like the ones Filipinos handed to soldiers at EDSA in 1986. */
function Bouquet() {
  return (
    <>
      <g fill="none" strokeLinecap="round">
        {["M342 246 Q337 212 330 177", "M344 246 Q348 200 352 150", "M345 246 Q356 214 367 184"].map((d) => (
          <g key={d}>
            <path d={d} stroke={INK} strokeWidth={7.5} />
            <path d={d} stroke="#4d8b31" strokeWidth={3.5} />
          </g>
        ))}
      </g>
      <g fill="#5fa83a" stroke={INK} strokeWidth={2}>
        <path d="M338 214 q-16 -4 -20 -16 q14 0 20 16z" />
        <path d="M349 202 q14 -8 22 -2 q-10 10 -22 2z" />
      </g>
      <Flower cx={330} cy={172} r={15} petals="#fcd116" center="#b45309" />
      <Flower cx={367} cy={180} r={13} petals="#ffffff" center="#f59e0b" />
      <Flower cx={352} cy={146} r={16} petals="#ffffff" center="#fcd116" />
      <path d="M343 226 q-12 -9 -14 2 q8 6 14 -2z M344 226 q12 -9 14 2 q-8 6 -14 -2z" fill="#fcd116" stroke={INK} strokeWidth={2} />
      <circle cx={343.5} cy={226} r={3} fill="#f2b705" stroke={INK} strokeWidth={1.6} />
    </>
  );
}

/** A petal from (cx, cy) pointing toward `deg`. */
function petal(cx: number, cy: number, deg: number, length: number, width: number) {
  const a = (deg * Math.PI) / 180;
  const [ux, uy] = [Math.cos(a), Math.sin(a)];
  const pt = (t: number, side: number) => `${r1(cx + ux * length * t - uy * side)} ${r1(cy + uy * length * t + ux * side)}`;
  return `M${cx} ${cy} C${pt(0.3, width * 0.6)} ${pt(0.85, width * 0.5)} ${pt(1, 0)} C${pt(0.85, -width * 0.5)} ${pt(0.3, -width * 0.6)} ${cx} ${cy}Z`;
}

/** A white lily, the flower of the Immaculate Conception. */
function Lily() {
  return (
    <>
      <path d="M343 248 Q346 196 350 140" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      <path d="M343 248 Q346 196 350 140" fill="none" stroke="#4d7c0f" strokeWidth={4} strokeLinecap="round" />
      <g fill="#65a30d" stroke={INK} strokeWidth={2} strokeLinejoin="round">
        <path d={petal(345, 216, -150, 30, 9)} />
        <path d={petal(347, 190, -35, 28, 9)} />
      </g>
      <g stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
        {[-160, -20].map((deg) => (
          <path key={deg} d={petal(350, 140, deg, 32, 15)} fill="#e6ebf5" />
        ))}
        {[-128, -90, -52].map((deg) => (
          <path key={deg} d={petal(350, 140, deg, 38, 18)} fill="#ffffff" />
        ))}
      </g>
      <g stroke="#c2410c" strokeWidth={1.8} strokeLinecap="round">
        <line x1={350} y1={136} x2={342} y2={114} />
        <line x1={350} y1={136} x2={358} y2={114} />
      </g>
      <g fill="#f59e0b">
        <circle cx={342} cy={113} r={2.8} />
        <circle cx={358} cy={113} r={2.8} />
      </g>
      <ellipse cx={350} cy={139} rx={4} ry={3} fill="#bef264" stroke={INK} strokeWidth={1.5} />
    </>
  );
}

function Balloons() {
  const balloons: [number, number, string, string][] = [
    [328, 128, "#ef4444", "0s"],
    [360, 108, "#facc15", "-1.1s"],
    [354, 160, "#3b82f6", "-2.2s"],
  ];
  return (
    <>
      {balloons.map(([x, y, color, delay]) => (
        <g key={color} className="adeng-bob" style={{ animationDelay: delay }}>
          <path d={`M${x} ${y + 24} Q${(x + GRIP[0]) / 2 + 6} ${(y + GRIP[1]) / 2} ${GRIP[0]} ${GRIP[1] - 24}`} fill="none" stroke={INK} strokeWidth={1.8} />
          <path d={`M${x - 4} ${y + 25} L${x} ${y + 19} L${x + 4} ${y + 25}Z`} fill={color} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <ellipse cx={x} cy={y} rx={17} ry={20} fill={color} stroke={INK} strokeWidth={3.5} />
          <ellipse cx={x - 6} cy={y - 8} rx={3.5} ry={6} fill="#fff" opacity={0.55} transform={`rotate(25 ${x - 6} ${y - 8})`} />
        </g>
      ))}
    </>
  );
}

/** A newspaper, for journalist and statesman Blas F. Ople. */
function Newspaper() {
  return (
    <g transform="rotate(-6 344 190)">
      <rect x={322} y={140} width={46} height={80} rx={2} fill="#f4f1e8" stroke={INK} strokeWidth={3.5} />
      <rect x={327} y={146} width={36} height={8} fill="#2b2b30" />
      <g stroke="#55555e" strokeWidth={3.5} strokeLinecap="round">
        <line x1={328} y1={162} x2={362} y2={162} />
        <line x1={328} y1={169} x2={352} y2={169} />
      </g>
      <rect x={328} y={176} width={15} height={13} fill="#9a9aa3" />
      <g stroke="#8a8a93" strokeWidth={1.6} strokeLinecap="round">
        {[178, 183, 188, 196, 201, 206, 211].map((y) => (
          <line key={y} x1={y > 190 ? 328 : 347} y1={y} x2={362} y2={y} />
        ))}
      </g>
    </g>
  );
}

/** A scroll, for the constitution drafted by the Malolos Congress. */
function Scroll() {
  return (
    <g transform="rotate(-6 344 176)">
      <rect x={326} y={132} width={38} height={76} fill="#f1e3bb" stroke={INK} strokeWidth={3} />
      <g stroke="#8b6b3a" strokeWidth={1.8} strokeLinecap="round">
        {[146, 154, 162, 170, 178, 186].map((y) => (
          <line key={y} x1={332} y1={y} x2={y === 186 ? 348 : 358} y2={y} />
        ))}
      </g>
      <rect x={320} y={124} width={50} height={13} rx={6.5} fill="#e0c98f" stroke={INK} strokeWidth={3} />
      <rect x={320} y={203} width={50} height={13} rx={6.5} fill="#e0c98f" stroke={INK} strokeWidth={3} />
      <path d="M352 196 l-5 16 l6 -4 l4 5 l1 -17z" fill="#b91c1c" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
      <circle cx={354} cy={194} r={6} fill="#b91c1c" stroke={INK} strokeWidth={2} />
    </g>
  );
}

/** Noli Me Tángere, Rizal's novel. */
function Book() {
  return (
    <g transform="rotate(8 344 200)">
      <rect x={326} y={148} width={38} height={70} rx={2} fill="#f3ead2" stroke={INK} strokeWidth={3.5} />
      <rect x={326} y={148} width={34} height={70} rx={2} fill="#7b2d26" stroke={INK} strokeWidth={3.5} />
      <rect x={326} y={148} width={7} height={70} fill="#5a1f1a" />
      <rect x={338} y={160} width={17} height={10} rx={1} fill="none" stroke="#e9b949" strokeWidth={2} />
      <line x1={339} y1={178} x2={354} y2={178} stroke="#e9b949" strokeWidth={2} />
      <line x1={342} y1={184} x2={351} y2={184} stroke="#e9b949" strokeWidth={2} />
    </g>
  );
}

/** A quill, for Plaridel and his La Solidaridad. */
function Quill() {
  return (
    <g transform={`translate(${GRIP[0]} ${GRIP[1]}) rotate(9)`}>
      <path d="M0 -24 C-15 -60 -18 -112 0 -150 C8 -118 10 -62 0 -24Z" fill="#f6f2e7" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <g stroke="#cfc6b0" strokeWidth={1.5} strokeLinecap="round">
        {[-50, -68, -86, -104, -122].map((y) => (
          <g key={y}>
            <line x1={0} y1={y} x2={-9} y2={y - 12} />
            <line x1={0} y1={y} x2={5} y2={y - 9} />
          </g>
        ))}
      </g>
      <line x1={0} y1={6} x2={0} y2={-146} stroke="#b8ad92" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
}

function Wrench() {
  const head = "M-5 -114.1 L-5 -102 L5 -102 L5 -114.1 A15 15 0 1 1 -5 -114.1Z";
  const handle = "M-5.5 -92 L-5.5 0 A5.5 5.5 0 0 0 5.5 0 L5.5 -92Z";
  return (
    <g transform={`translate(${GRIP[0]} ${GRIP[1] + 2}) rotate(7)`}>
      <g fill={INK} stroke={INK} strokeWidth={7} strokeLinejoin="round">
        <path d={head} />
        <path d={handle} />
      </g>
      <g fill="#b9c2cc">
        <path d={head} />
        <path d={handle} />
      </g>
      <path d="M-2.5 -88 V-8" stroke="#e8edf2" strokeWidth={2.5} strokeLinecap="round" />
    </g>
  );
}

// ------------------------------------------------------------------ outfits

const POM: [number, number, number][] = [
  [186, 4, 12],
  ...Array.from({ length: 8 }, (_, i): [number, number, number] => [...polar(186, 4, 10, i * 45 + 20), 6.5]),
];
// The fur trim's fluffy top edge follows the fold, stopping short of the beanie's sides.
const FUR_FOLD = FOLD.filter(([x]) => x >= 20 && x <= 300);
const FUR_EDGE = along(shift(FUR_FOLD, 5), 12.5);

function Christmas() {
  return (
    <>
      <Recolor regions={["crown"]} name="santa" stops={RAMPS.santa} />
      <Garment regions={["cuff"]} name="fur" fill="#fbfbfa" />
      <Clip regions={["beanie"]} name="fur-edge" inset={4}>
        {FUR_EDGE.map(([x, y]) => (
          <circle key={`o${x}`} cx={x} cy={y} r={7} fill={INK} stroke={INK} strokeWidth={5} />
        ))}
        <polyline points={FUR_FOLD.map((p) => p.join(" ")).join(" ")} fill="none" stroke="#fbfbfa" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        {FUR_EDGE.map(([x, y]) => (
          <circle key={`f${x}`} cx={x} cy={y} r={7} fill="#fbfbfa" />
        ))}
      </Clip>
      <Sticker>
        <Fluff circles={POM} fill="#fbfbfa" />
      </Sticker>
      <Glow cx={348} cy={104} r={60} color="#ffd166" />
      <Held>
        <Parol />
      </Held>
    </>
  );
}

function NewYear() {
  const { id, url } = useRefs();
  return (
    <>
      <pattern id={id("dots")} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(-14)">
        <circle cx="5" cy="5" r="4.2" fill="#f7c948" />
        <circle cx="15" cy="15" r="4.2" fill="#f7c948" />
      </pattern>
      {/* Only the black fabric gets dots, not the white panels, stripes or outlines. */}
      <filter id={id("fabric")} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  .2126 .7152 .0722 0 0" />
        <feComponentTransfer>
          <feFuncA type="table" tableValues="0 0 0 .8 1 1 .5 0 0 0 0 0 0 0 0 0 0 0 0 0 0" />
        </feComponentTransfer>
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
      <mask id={id("cloth")} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <Sprite filter={url("fabric")} />
      </mask>
      <Clip regions={["jacket", "shorts"]} name="dots">
        <rect width={W} height={H} fill={url("dots")} mask={url("cloth")} />
      </Clip>
      <Sticker>
        <Confetti />
        <PartyHat />
      </Sticker>
      <Held>
        <Torotot />
      </Held>
    </>
  );
}

function Collar({ fill, depth = 8 }: { fill: string; depth?: number }) {
  return <path d={neckBand(depth)} fill={fill} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />;
}

function Lunar() {
  return (
    <>
      <Garment regions={["jacket", "shirt"]} name="silk" fill="#c8161d" />
      <Garment regions={["hem", "cuffL", "cuffR"]} name="trim" fill="#e9b949" />
      <Collar fill="#c8161d" />
      <path d={neckBand(8).replace(/Z$/, "")} fill="none" stroke="#f2c14e" strokeWidth={1.6} transform="translate(0 3)" opacity={0.9} />
      <line x1={at(338)[0]} y1={338} x2={at(428)[0]} y2={428} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      {[352, 373, 394, 414].map((y) => {
        const [x] = at(y);
        return (
          <g key={y} transform={`translate(${x} ${y}) rotate(-10)`} stroke={INK} strokeWidth={1.2}>
            <ellipse cx={-7} cy={0} rx={6.5} ry={2.8} fill="none" stroke="#f2c14e" strokeWidth={2.4} />
            <ellipse cx={7} cy={0} rx={6.5} ry={2.8} fill="none" stroke="#f2c14e" strokeWidth={2.4} />
            <circle r={2.8} fill="#f2c14e" />
          </g>
        );
      })}
      <Held>
        <Lantern />
      </Held>
    </>
  );
}

/** Barong Tagalog: sheer cream fabric, an embroidered front, collar and placket. */
function Barong({ children }: { children: ReactNode }) {
  const vine = (side: number) => {
    const points: Point[] = [];
    for (let y = 340; y <= 420; y += 4) points.push([r1(frontX(y) + side * 12 + 3 * Math.sin(((y - 340) / 16) * Math.PI * 2)), y]);
    return points;
  };
  return (
    <>
      <Garment regions={["jacket", "shirt"]} name="barong" fill="#f4ecd8" />
      <g fill="none" stroke="#bf9f5f" strokeWidth={1.5} strokeLinecap="round">
        <path d={smooth(vine(-1))} />
        <path d={smooth(vine(1))} />
      </g>
      <g fill="#bf9f5f">
        {[348, 364, 380, 396, 412].flatMap((y) => [-1, 1].map((side) => <circle key={`${y}${side}`} cx={r1(frontX(y) + side * 17)} cy={y} r={1.8} />))}
      </g>
      <g stroke="#bf9f5f" strokeWidth={1.2}>
        <line x1={at(334)[0] - 3.5} y1={334} x2={at(398)[0] - 3.5} y2={398} />
        <line x1={at(334)[0] + 3.5} y1={334} x2={at(398)[0] + 3.5} y2={398} />
      </g>
      <g fill="#fffdf6" stroke={INK} strokeWidth={1.2}>
        {[345, 358, 371, 384].map((y) => (
          <circle key={y} cx={at(y)[0]} cy={y} r={2.3} />
        ))}
      </g>
      <g fill="#f8f1df" stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
        <path d="M175 314 C184 322 192 327 200 330 L195 345 C186 336 179 328 172 321Z" />
        <path d="M221 317 C214 324 207 328 200 330 L206 345 C213 336 219 329 223 324Z" />
      </g>
      {children}
    </>
  );
}

/** A Katipunero's white camisa, red trousers and red pañuelo. */
function Katipunero({ children }: { children: ReactNode }) {
  return (
    <>
      <Garment regions={["jacket", "shirt"]} name="camisa" fill="#f7f5ee" />
      <Recolor regions={["shorts"]} name="trousers" stops={RAMPS.red} />
      <Collar fill="#c8102e" depth={7} />
      <g fill="#c8102e" stroke={INK} strokeWidth={2.2} strokeLinejoin="round">
        <path d="M197 336 L187 358 L197 353 Z" />
        <path d="M203 336 L212 357 L202 352 Z" />
        <ellipse cx={200} cy={336} rx={6} ry={5} />
      </g>
      {children}
    </>
  );
}

/** Rayadillo: the pinstriped uniform of the revolutionary army and the First Republic. */
function Rayadillo({ children }: { children: ReactNode }) {
  const { id, url } = useRefs();
  return (
    <>
      <pattern id={id("rayadillo")} width="4.6" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)">
        <rect width="4.6" height="10" fill="#e2e9f0" />
        <rect width="1.4" height="10" fill="#6f87a5" />
      </pattern>
      <Garment regions={["jacket", "shirt"]} name="rayadillo" fill={url("rayadillo")} />
      <Collar fill={url("rayadillo")} />
      <line x1={at(338)[0]} y1={338} x2={at(428)[0]} y2={428} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      <g fill="none" stroke={INK} strokeWidth={1.8} strokeLinejoin="round">
        <path d="M152 352 h24 v20 h-24z M151 350 h26 l-2 8 h-22z" transform="rotate(-10 164 361)" />
        <path d="M249 344 h24 v20 h-24z M248 342 h26 l-2 8 h-22z" transform="rotate(-10 261 353)" />
      </g>
      <g fill="#e9b949" stroke={INK} strokeWidth={1.3}>
        {[346, 364, 382, 400, 417].map((y) => (
          <circle key={y} cx={at(y)[0]} cy={y} r={2.8} />
        ))}
        <circle cx={163} cy={355} r={2} />
        <circle cx={260} cy={347} r={2} />
      </g>
      {children}
    </>
  );
}

/** An ilustrado's dark coat, white shirt and black bow tie. */
function Ilustrado({ children }: { children: ReactNode }) {
  return (
    <>
      <Garment regions={["jacket"]} name="coat" fill="#2a2a31" />
      <Garment regions={["shirt"]} name="shirt" fill="#f6f5f0" />
      <g fill="#3a3a44" stroke={INK} strokeWidth={1.8} strokeLinejoin="round">
        <path d="M171 316 L182 326 L187 372 L167 340Z" />
        <path d="M223 305 L233 372 L249 332 L242 302Z" />
      </g>
      <g transform="rotate(-10 200 334)" stroke={INK} strokeWidth={2} strokeLinejoin="round">
        <path d="M199 334 L186 327 L187 342Z" fill="#17171c" />
        <path d="M201 334 L214 326 L214 341Z" fill="#17171c" />
        <rect x={196.5} y={330} width={7} height={8} rx={2} fill="#2a2a31" />
      </g>
      {children}
    </>
  );
}

function Independence() {
  return (
    <>
      <Recolor regions={["jacketL"]} name="blue" stops={RAMPS.blue} />
      <Recolor regions={["jacketR"]} name="red" stops={RAMPS.red} />
      <Recolor regions={["stripes"]} name="gold" stops={RAMPS.gold} />
      <Recolor regions={["shirt"]} name="white" stops={RAMPS.white} />
      <g stroke="#b88a06" strokeWidth={0.8}>
        <Sun cx={at(372)[0]} cy={372} r={6} color="#fcd116" />
        <polygon points={star(193, 344, 4.2, 1.8)} fill="#fcd116" />
        <polygon points={star(220, 342, 4.2, 1.8)} fill="#fcd116" />
        <polygon points={star(at(404)[0], 404, 4.2, 1.8)} fill="#fcd116" />
      </g>
      <Held>
        <PhFlag />
      </Held>
    </>
  );
}

const VEST =
  "M152 312 L176 318 L181 328 L186 375 L191 410 L197 442 L196 452 L136 452 L139 380 L136 335Z " +
  "M222 306 L259 295 L280 342 L300 412 L302 420 L243 440 L235 380 L228 335Z";

/** Labor Day: a hi-vis safety vest over the jacket. */
function Labor() {
  const { id, url } = useRefs();
  const band = (c: number) => `M120 ${r1(c + 6.5 - 4)} L320 ${r1(c - 0.218 * 170 - 4)} L320 ${r1(c - 0.218 * 170 + 4)} L120 ${r1(c + 6.5 + 4)}Z`;
  return (
    <>
      <clipPath id={id("vest")}>
        <path d={VEST} />
      </clipPath>
      <Clip regions={["jacket"]} name="vest" inset={EDGE}>
        <g clipPath={url("vest")}>
          <rect width={W} height={H} fill="#ff7a1a" />
          <g fill="#dfe3e8" stroke="#9aa3ad" strokeWidth={1}>
            <path d={band(380)} />
            <path d={band(405)} />
          </g>
          <Sprite filter={url("ink")} mask={url("plain")} />
        </g>
        <path d={VEST} fill="none" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
      </Clip>
      <Held>
        <Wrench />
      </Held>
    </>
  );
}

function Undas() {
  return (
    <>
      <Glow cx={344} cy={150} r={46} color="#ffb347" />
      <Held>
        <Candle />
      </Held>
    </>
  );
}

function Eid() {
  return (
    <>
      <Glow cx={349} cy={150} r={52} color="#ffd166" />
      <Held>
        <Fanous />
      </Held>
    </>
  );
}

const holding = (Prop: () => ReactNode) =>
  function Look() {
    return (
      <Held>
        <Prop />
      </Held>
    );
  };

const LOOKS: Record<HolidayTheme, () => ReactNode> = {
  "new-year": NewYear,
  republic: () => (
    <Rayadillo>
      <Held>
        <PhFlag />
      </Held>
    </Rayadillo>
  ),
  ople: () => (
    <Barong>
      <Held>
        <Newspaper />
      </Held>
    </Barong>
  ),
  lunar: Lunar,
  edsa: holding(Bouquet),
  eid: Eid,
  "holy-week": holding(Palaspas),
  valor: () => (
    <Barong>
      <Held>
        <PhFlag />
      </Held>
    </Barong>
  ),
  labor: Labor,
  independence: Independence,
  fiesta: holding(Balloons),
  ninoy: holding(PhFlag),
  heroes: () => (
    <Katipunero>
      <Held>
        <PhFlag />
      </Held>
    </Katipunero>
  ),
  plaridel: () => (
    <Ilustrado>
      <Held>
        <Quill />
      </Held>
    </Ilustrado>
  ),
  malolos: () => (
    <Barong>
      <Held>
        <Scroll />
      </Held>
    </Barong>
  ),
  undas: Undas,
  goyo: () => (
    <Rayadillo>
      <Held>
        <PhFlag />
      </Held>
    </Rayadillo>
  ),
  bonifacio: () => (
    <Katipunero>
      <Held>
        <KatipunanFlag />
      </Held>
    </Katipunero>
  ),
  immaculate: holding(Lily),
  christmas: Christmas,
  rizal: () => (
    <Ilustrado>
      <Held>
        <Book />
      </Held>
    </Ilustrado>
  ),
};

export default function Outfit({ theme, animate = true }: { theme: HolidayTheme; animate?: boolean }) {
  const scope = `adeng${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const Look = LOOKS[theme];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      aria-hidden="true"
      focusable="false"
      className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${animate ? "" : "adeng-still"}`}
    >
      <Scope.Provider value={scope}>
        <SharedDefs />
        <Look />
      </Scope.Provider>
    </svg>
  );
}
