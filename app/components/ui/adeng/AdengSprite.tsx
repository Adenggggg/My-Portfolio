import { Suspense } from "react";
import type { HolidayTheme } from "~/data/holidays";
import { lazyDecoration } from "~/lib/holiday-context";
import { SPRITE } from "./sprite";

// The holiday art is only downloaded on days Adeng dresses up. If it can't be
// fetched, he just keeps his usual outfit.
const Outfit = lazyDecoration(() => import("./outfits"));

type Props = {
  /** Holiday look to wear; leave empty on ordinary days. */
  theme?: HolidayTheme | null;
  /** Wrapper classes: size, shadow, entrance animation. */
  className?: string;
  /** Classes for the base image. */
  imgClassName?: string;
  /** Let the props move (waving flag, flickering candle). */
  animate?: boolean;
  width?: number;
  height?: number;
};

/**
 * Adeng, with an optional holiday outfit layered over the original sprite.
 * The outfit recolors his clothes and hands him a prop, but never touches his
 * face, proportions or line art.
 */
export function AdengSprite({ theme, className = "", imgClassName = "h-auto w-full", animate = true, width, height }: Props) {
  return (
    <span className={`relative block ${className}`}>
      <img
        src={SPRITE.src}
        alt=""
        width={width}
        height={height}
        draggable={false}
        className={`block select-none ${imgClassName}`}
      />
      {theme && (
        <Suspense fallback={null}>
          <Outfit theme={theme} animate={animate} />
        </Suspense>
      )}
    </span>
  );
}
