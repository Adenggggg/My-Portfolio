/**
 * Figma files shown live on the Designs → Figma tab.
 *
 * To add one: in Figma click Share → set "Anyone with the link" to "can view",
 * copy the link, and add an entry below. `poster` is optional — a static image
 * shown while the live embed loads (export a frame, put it in public/figma/).
 */
export type FigmaDesign = {
  title: string;
  /** The normal Figma share link (figma.com/design/…, /file/… or /proto/…) */
  url: string;
  description?: string;
  category?: string;
  poster?: string;
};

export const figmaDesigns: FigmaDesign[] = [
  {
    title: "My Portfolio",
    url: "https://www.figma.com/design/WYAdQwVMuNbj55jAIDyAYm/My-Portfolio?node-id=0-1",
    description: "Desktop and mobile layouts for this portfolio — the Home, Projects, Videos and Designs pages.",
    category: "Web Design",
    poster: "/figma/my-portfolio.webp",
  },
  {
    title: "Smiski",
    url: "https://www.figma.com/design/vgHiqUW6kHoCsEjMrXDjsT/Smiski?node-id=1-18052",
    description: "UI design for Smiski — a dating request app for sending, accepting, or declining romantic interest requests.",
    category: "Web App",
  },
];

/** Turns a Figma share link into its official embed URL. */
export function figmaEmbedUrl(url: string, theme: "dark" | "light", { interactive = false } = {}) {
  const u = new URL(url);
  const params = new URLSearchParams({ "embed-host": "share", theme });
  const node = u.searchParams.get("node-id");
  if (node) params.set("node-id", node);
  if (!interactive) {
    // Clean preview for the card: no footer bar or page picker
    params.set("footer", "false");
    params.set("page-selector", "false");
    params.set("viewport-controls", "false");
  }
  return `https://embed.figma.com${u.pathname}?${params}`;
}
