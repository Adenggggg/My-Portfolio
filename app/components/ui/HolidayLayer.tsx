import { useEffect, useRef, useState } from "react";
import { THEME_STYLES, type HolidayDecor } from "~/data/holidays";
import type { ActiveHoliday } from "~/lib/holidays";

/** The garland up top and the one-time greeting card, for a holiday that shows them. */
export default function HolidayLayer({ active }: { active: ActiveHoliday }) {
  const style = THEME_STYLES[active.theme];
  return (
    <>
      {active.decorate && style.decor && <Garland key={active.theme} decor={style.decor} accent={style.accent} />}
      {active.phase === "day" && <Greeting key={`${active.date}-${active.holiday.id}`} active={active} />}
    </>
  );
}

// ------------------------------------------------------------------ garland

const CELL = 56;
const BULBS = ["#ef4444", "#22c55e", "#facc15", "#3b82f6", "#f97316"];
const PENNANTS = ["#f43f5e", "#facc15", "#3b82f6", "#22c55e", "#f97316", "#a855f7"];
const FLAG = ["#0038a8", "#ce1126", "#fcd116", "#f8fafc"];

/** Height of the wire at a point along one cell's sag. */
const sag = (t: number, depth: number) => 1.5 + 4 * depth * t * (1 - t);

function Pennants({ x, i, colors }: { x: number; i: number; colors: string[] }) {
  return (
    <>
      <path d={`M${x} 1.5 Q${x + CELL / 2} ${1.5 + 2 * 4} ${x + CELL} 1.5`} className="decor-wire" />
      {[0, 1, 2].map((k) => {
        const [t1, t2] = [(4 + k * 17) / CELL, (17 + k * 17) / CELL];
        const [y1, y2] = [sag(t1, 4), sag(t2, 4)];
        const color = colors[(i * 3 + k) % colors.length];
        return (
          <path
            key={k}
            d={`M${x + t1 * CELL} ${y1} L${x + t2 * CELL} ${y2} L${x + ((t1 + t2) / 2) * CELL} ${Math.max(y1, y2) + 9}Z`}
            fill={color}
            stroke={color === "#f8fafc" ? "rgba(15,23,42,.25)" : "none"}
            strokeWidth={0.75}
          />
        );
      })}
    </>
  );
}

function Cell({ decor, i }: { decor: HolidayDecor; i: number }) {
  const x = i * CELL;
  const delay = { animationDelay: `${-((i * 0.37) % 2.4).toFixed(2)}s` };
  switch (decor) {
    case "lights": {
      const color = BULBS[i % BULBS.length];
      return (
        <>
          <path d={`M${x} 1.5 Q${x + CELL / 2} 8.5 ${x + CELL} 1.5`} className="decor-wire" />
          <circle cx={x + 28} cy={10.5} r={5.5} fill={color} opacity={0.18} />
          <rect x={x + 26.6} y={4.6} width={2.8} height={2.4} rx={0.6} fill="#64748b" />
          <ellipse cx={x + 28} cy={10.2} rx={2.6} ry={3.5} fill={color} className="decor-twinkle" style={delay} />
        </>
      );
    }
    case "sparkles": {
      const spots: [number, number, number, string][] = [
        [10 + (i * 7) % 14, 4 + (i % 3) * 2.5, 3.2, "#f5c542"],
        [38 + (i * 5) % 10, 5 + ((i + 1) % 3) * 2.5, 2.4, i % 2 ? "#f0abfc" : "#f5c542"],
      ];
      return (
        <>
          {spots.map(([sx, sy, s, color], k) => (
            <path
              key={k}
              d={`M${x + sx} ${sy - s}L${x + sx + s * 0.28} ${sy - s * 0.28}L${x + sx + s} ${sy}L${x + sx + s * 0.28} ${sy + s * 0.28}L${x + sx} ${sy + s}L${x + sx - s * 0.28} ${sy + s * 0.28}L${x + sx - s} ${sy}L${x + sx - s * 0.28} ${sy - s * 0.28}Z`}
              fill={color}
              className="decor-twinkle"
              style={{ animationDelay: `${-(((i + k) * 0.53) % 2.4).toFixed(2)}s` }}
            />
          ))}
          <circle cx={x + 26} cy={3 + (i % 4)} r={0.9} fill="#f5c542" opacity={0.7} />
        </>
      );
    }
    case "banderitas":
      return <Pennants x={x} i={i} colors={PENNANTS} />;
    case "flags":
      return <Pennants x={x} i={i} colors={FLAG} />;
    case "lanterns":
      return (
        <>
          <path d={`M${x} 1.5 Q${x + CELL / 2} 5.5 ${x + CELL} 1.5`} className="decor-wire" />
          <g className="decor-sway" style={{ ...delay, transformOrigin: `${x + 28}px 3.5px` }}>
            <line x1={x + 28} y1={3.5} x2={x + 28} y2={6} stroke="#b45309" strokeWidth={0.8} />
            <ellipse cx={x + 28} cy={9.6} rx={4.4} ry={3.7} fill="#dc2626" />
            <rect x={x + 25.6} y={5.4} width={4.8} height={1.4} rx={0.5} fill="#f2c14e" />
            <rect x={x + 25.6} y={12.6} width={4.8} height={1.4} rx={0.5} fill="#f2c14e" />
            <line x1={x + 28} y1={14} x2={x + 28} y2={15.5} stroke="#f2c14e" strokeWidth={1} />
          </g>
        </>
      );
    case "crescents": {
      const drop = 5 + (i % 3) * 2;
      const cx = x + 28;
      return (
        <>
          <path d={`M${x} 1.5 Q${x + CELL / 2} 5.5 ${x + CELL} 1.5`} className="decor-wire" />
          <line x1={cx} y1={3.5} x2={cx} y2={drop} stroke="#d4a72c" strokeWidth={0.6} opacity={0.8} />
          {i % 2 ? (
            <path
              d={`M${cx + 1.5} ${drop} A4 4 0 1 0 ${cx + 1.5} ${drop + 8} A3.1 3.1 0 1 1 ${cx + 1.5} ${drop}Z`}
              fill="#f5c542"
              className="decor-twinkle"
              style={delay}
            />
          ) : (
            <path
              d={`M${cx} ${drop}L${cx + 1.1} ${drop + 2.6}L${cx + 3.6} ${drop + 2.9}L${cx + 1.7} ${drop + 4.6}L${cx + 2.3} ${drop + 7.2}L${cx} ${drop + 5.8}L${cx - 2.3} ${drop + 7.2}L${cx - 1.7} ${drop + 4.6}L${cx - 3.6} ${drop + 2.9}L${cx - 1.1} ${drop + 2.6}Z`}
              fill="#f5c542"
              className="decor-twinkle"
              style={delay}
            />
          )}
        </>
      );
    }
    default:
      return null;
  }
}

function Garland({ decor, accent }: { decor: HolidayDecor; accent: [string, string] }) {
  const [cells, setCells] = useState(0);

  useEffect(() => {
    const fit = () => setCells(Math.ceil(window.innerWidth / CELL) + 1);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  if (decor === "ribbon") {
    return (
      <div
        aria-hidden
        className="holiday-decor pointer-events-none fixed inset-x-0 top-0 z-[51] h-[3px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent[0]} 18%, ${accent[0]} 50%, ${accent[1]} 50%, ${accent[1]} 82%, transparent)`,
          opacity: 0.85,
        }}
      />
    );
  }

  return (
    <div aria-hidden className="holiday-decor pointer-events-none fixed inset-x-0 top-0 z-[51] h-4 overflow-hidden">
      <svg width={cells * CELL} height={16} className="absolute left-0 top-0 block">
        {Array.from({ length: cells }, (_, i) => (
          <Cell key={i} decor={decor} i={i} />
        ))}
      </svg>
    </div>
  );
}

// ------------------------------------------------------------------ greeting

const SHOW_AFTER = 1400;
const HIDE_AFTER = 12000;

function PhFlagIcon() {
  return (
    <svg width="24" height="12" viewBox="0 0 24 12" aria-hidden className="rounded-[2px] shadow-sm">
      <rect width="24" height="6" fill="#0038a8" />
      <rect y="6" width="24" height="6" fill="#ce1126" />
      <path d="M0 0 L10.4 6 L0 12Z" fill="#fff" />
      <circle cx="3.6" cy="6" r="1.5" fill="#fcd116" />
    </svg>
  );
}

const isFlag = (emoji: string) => /\p{Regional_Indicator}/u.test(emoji);

/** A small card that says hello on the holiday itself, once per visit. */
function Greeting({ active }: { active: ActiveHoliday }) {
  const { holiday, today, theme, date } = active;
  const [a, b] = THEME_STYLES[theme].accent;
  const [state, setState] = useState<"hidden" | "shown" | "leaving">("hidden");
  const held = useRef(false);
  const storageKey = `holiday-greeted:${date}:${holiday.id}`;

  useEffect(() => {
    try {
      if (sessionStorage.getItem(storageKey)) return;
    } catch {
      // Private mode: greet anyway.
    }
    const t = window.setTimeout(() => {
      setState("shown");
      try {
        sessionStorage.setItem(storageKey, "1");
      } catch {
        // Ignore.
      }
    }, SHOW_AFTER);
    return () => window.clearTimeout(t);
  }, [storageKey]);

  useEffect(() => {
    if (state !== "shown") return;
    const t = window.setTimeout(() => !held.current && setState("leaving"), HIDE_AFTER);
    return () => window.clearTimeout(t);
  }, [state]);

  useEffect(() => {
    if (state !== "leaving") return;
    const t = window.setTimeout(() => setState("hidden"), 300);
    return () => window.clearTimeout(t);
  }, [state]);

  if (state === "hidden") return null;

  const others = today.filter((h) => h.id !== holiday.id);

  return (
    <div
      role="status"
      aria-live="polite"
      onMouseEnter={() => (held.current = true)}
      onMouseLeave={() => (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={() => (held.current = false)}
      // Phones: under the navbar, clear of Adeng's speech bubble. Larger screens: bottom left.
      className={`holiday-card fixed inset-x-3 top-[4.5rem] z-[54] md:inset-x-auto md:bottom-6 md:left-6 md:top-auto md:w-[360px] ${
        state === "leaving"
          ? "animate-out fade-out slide-out-to-top-2 fill-mode-forwards duration-300 md:slide-out-to-bottom-2"
          : "animate-in fade-in slide-in-from-top-3 duration-500 md:slide-in-from-bottom-3"
      }`}
    >
      <div
        className="relative flex gap-3 overflow-hidden rounded-2xl p-3.5 pr-9 shadow-2xl"
        style={{ border: "1px solid var(--border-hov)", background: "var(--bg-card)" }}
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-[3px]" style={{ background: `linear-gradient(90deg, ${a}, ${b})` }} />
        <span
          aria-hidden
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl leading-none"
          style={{
            background: `linear-gradient(135deg, color-mix(in srgb, ${a} 24%, var(--bg-card2)), color-mix(in srgb, ${b} 24%, var(--bg-card2)))`,
          }}
        >
          {isFlag(holiday.emoji) ? <PhFlagIcon /> : holiday.emoji}
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug" style={{ color: "var(--text-1)" }}>
            {holiday.greeting}
          </p>
          <p className="mt-0.5 text-[10.5px] font-medium uppercase tracking-wider" style={{ color: "var(--text-3)" }}>
            {holiday.name} · {holiday.label}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-2)" }}>
            {holiday.note}
          </p>
          {others.length > 0 && (
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--text-3)" }}>
              Also today: {others.map((h) => h.name).join(" · ")}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setState("leaving")}
          aria-label="Dismiss greeting"
          className="hover-text-1 absolute right-2 top-2.5 flex h-7 w-7 items-center justify-center rounded-lg transition-colors"
          style={{ color: "var(--text-3)" }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
