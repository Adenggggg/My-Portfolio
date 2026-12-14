import { useId } from "react";

/** AF monogram: the A's right leg is the F's stem, and one crossbar runs through both letters. */
export function Logo({ className }: { className?: string }) {
  const gradient = useId();

  return (
    <svg viewBox="0 0 100 100" fill="none" className={className} role="img" aria-label="Adriane Frane logo">
      <defs>
        <linearGradient id={gradient} x1="33" y1="0" x2="79" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-2)" />
        </linearGradient>
      </defs>
      <path d="M38.8 54H46.5V65H32.8ZM57.5 54H79V65H57.5Z" fill={`url(#${gradient})`} />
      <path d="M10 84L47 16H88V27H57.5V84H46.5V39.9L22.5 84Z" fill="currentColor" />
    </svg>
  );
}
