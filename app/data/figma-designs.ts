export type FigmaDesign = {
  title: string;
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

export function figmaEmbedUrl(url: string, theme: "dark" | "light", { interactive = false } = {}) {
  const u = new URL(url);
  const params = new URLSearchParams({ "embed-host": "share", theme });
  const node = u.searchParams.get("node-id");
  if (node) params.set("node-id", node);
  if (!interactive) {
    params.set("footer", "false");
    params.set("page-selector", "false");
    params.set("viewport-controls", "false");
  }
  return `https://embed.figma.com${u.pathname}?${params}`;
}
