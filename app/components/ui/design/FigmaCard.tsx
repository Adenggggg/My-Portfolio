import { useEffect, useState } from "react";
import { useTheme } from "~/lib/theme";
import { figmaEmbedUrl, type FigmaDesign } from "~/data/figma-designs";
import { FigmaIcon } from "~/components/ui/design/icons";

// Figma's own canvas colours, so the poster blends into the live embed when it takes over
const FIGMA_CANVAS = { dark: "#2c2c2c", light: "#f5f5f5" } as const;

function LiveBadge() {
  return (
    <div
      className="pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full px-2 py-1 backdrop-blur-sm"
      style={{ background: "rgba(0,0,0,0.45)" }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#4ade80", boxShadow: "0 0 6px #4ade80" }} />
      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/80">Live</span>
    </div>
  );
}

/** Full-screen, fully interactive Figma viewer (pan, zoom, switch pages). */
function FigmaViewer({ design, onClose }: { design: FigmaDesign; onClose: () => void }) {
  const { theme } = useTheme();

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-label={design.title}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 md:p-6 animate-in fade-in duration-200"
      style={{ background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[90vh] w-[min(1400px,100%)] flex-col overflow-hidden rounded-2xl shadow-2xl animate-in zoom-in-95 duration-300"
        style={{ border: "1px solid var(--border-hov)", background: "var(--bg-card)" }}
      >
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: "1px solid var(--border-col)" }}>
          <FigmaIcon />
          <p className="truncate text-sm font-semibold" style={{ color: "var(--text-1)" }}>
            {design.title}
          </p>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] sm:inline" style={{ color: "var(--text-3)" }}>
            Drag to pan · scroll to zoom
          </span>
          <a
            href={design.url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary ml-auto px-3.5 py-1.5 text-xs"
          >
            Open in Figma
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </a>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hover-text-1 flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ color: "var(--text-3)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
        <iframe
          src={figmaEmbedUrl(design.url, theme, { interactive: true })}
          title={`${design.title} — Figma`}
          allowFullScreen
          className="h-full w-full flex-1 border-0"
        />
      </div>
    </div>
  );
}

export function FigmaCard({ design }: { design: FigmaDesign }) {
  const { theme } = useTheme();
  const [ready, setReady] = useState(false);
  const [viewing, setViewing] = useState(false);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setViewing(true)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setViewing(true)}
        className="spotlight lift group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl"
        style={{ border: "1px solid var(--border-col)", background: "var(--bg-card)" }}
      >
        {/* Live preview */}
        <div className="relative aspect-16/10 w-full overflow-hidden" style={{ background: FIGMA_CANVAS[theme] }}>
          <iframe
            key={theme}
            src={figmaEmbedUrl(design.url, theme)}
            title={`${design.title} preview`}
            loading="lazy"
            tabIndex={-1}
            // Figma reports "loaded" before its canvas paints, so keep the poster up a moment longer
            onLoad={() => setTimeout(() => setReady(true), 3500)}
            className="pointer-events-none absolute inset-0 h-full w-full border-0"
          />
          {/* Poster / loading state until the live embed has painted */}
          <div
            className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}
            style={{ background: FIGMA_CANVAS[theme] }}
          >
            {design.poster ? (
              <img src={design.poster} alt="" className="h-full w-full object-contain p-4" />
            ) : (
              <div className="h-full w-full animate-pulse" style={{ background: "var(--bg-card2)" }} />
            )}
          </div>

          {/* Hover call-to-action */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/35">
            <span className="flex translate-y-2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-black opacity-0 shadow-lg transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              Explore design
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
            </span>
          </div>

          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
            style={{ background: "linear-gradient(to top, var(--bg-card), transparent)" }}
          />
          <LiveBadge />
        </div>

        {/* Info */}
        <div className="relative flex flex-1 flex-col justify-between gap-4 p-5">
          <div className="space-y-2.5">
            {design.category && (
              <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: "var(--text-3)" }}>
                {design.category}
              </p>
            )}
            <h3 className="text-base font-semibold leading-snug transition-transform duration-300 group-hover:translate-x-0.5" style={{ color: "var(--text-1)" }}>
              {design.title}
            </h3>
            {design.description && (
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-2)" }}>
                {design.description}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium" style={{ background: "var(--bg-card2)", color: "var(--text-2)" }}>
              <FigmaIcon size={11} />
              Figma
            </span>
            <a
              href={design.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="hover-text-1 ml-auto flex items-center gap-1.5 text-xs transition-colors"
              style={{ color: "var(--text-3)" }}
            >
              Open in Figma
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {viewing && <FigmaViewer design={design} onClose={() => setViewing(false)} />}
    </>
  );
}
