import { useState } from "react";
import type { Design } from "~/lib/design";

export function DesignCard({ design }: { design: Design }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setRevealed((r) => !r)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") setRevealed((r) => !r);
      }}
      className="lift group relative break-inside-avoid cursor-pointer overflow-hidden rounded-xl"
      style={{ border: "1px solid var(--border-col)" }}
    >
      <img
        src={design.image}
        alt={design.title}
        width={design.width}
        height={design.height}
        loading="lazy"
        className={`h-auto w-full object-cover transition-all duration-700 ease-out group-hover:scale-105 group-hover:brightness-75 ${
          revealed ? "scale-105 brightness-75" : ""
        }`}
      />

      <div
        className={`pointer-events-none absolute inset-0 flex flex-col items-start justify-end gap-2 p-3 md:flex-row md:items-end md:justify-between md:gap-3 md:p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 ${
          revealed ? "opacity-100" : ""
        }`}
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.85), rgba(0,0,0,0.25) 65%)" }}
      >
        <p className="translate-y-2 text-sm font-medium text-white transition-transform duration-300 group-hover:translate-y-0">{design.title}</p>
        {design.category && (
          <span
            className="shrink-0 rounded-md px-2 py-1 text-xs text-white backdrop-blur-sm"
            style={{ background: "rgba(255,255,255,0.2)" }}
          >
            {design.category}
          </span>
        )}
      </div>
    </div>
  );
}