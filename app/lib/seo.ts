export const SITE_URL = "https://adriane-dev.vercel.app";

const SITE_NAME = "Adriane Frane";
const OG_IMAGE = `${SITE_URL}/og.png`;

type Seo = { title: string; description: string; path: string };

export function seo({ title, description, path }: Seo) {
  const url = `${SITE_URL}${path}`;
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: OG_IMAGE },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "Adriane Frane — UI/UX Designer & Full-Stack Developer" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: OG_IMAGE },
  ];
}
