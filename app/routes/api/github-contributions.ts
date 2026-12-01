import { GITHUB_USERNAME } from "~/data/social-links";

type Day = { date: string; count: number; level: number };

const TTL_MS = 30_000;
let cache: { at: number; body: string } | null = null;

function parseCalendar(html: string): Day[] {
  const cells = new Map<string, { date: string; level: number }>();
  for (const match of html.matchAll(/<td\b[^>]*\bdata-date="(\d{4}-\d{2}-\d{2})"[^>]*>/g)) {
    const tag = match[0];
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    const level = Number(/\bdata-level="(\d)"/.exec(tag)?.[1] ?? 0);
    if (id) cells.set(id, { date: match[1], level });
  }

  const counts = new Map<string, number>();
  for (const match of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const n = /^([\d,]+)\s+contributions?/i.exec(match[2].trim());
    counts.set(match[1], n ? Number(n[1].replace(/,/g, "")) : 0);
  }

  return [...cells.entries()]
    .map(([id, cell]) => ({ date: cell.date, level: cell.level, count: counts.get(id) ?? 0 }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function json(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=30",
    },
  });
}

export async function loader() {
  if (cache && Date.now() - cache.at < TTL_MS) return json(cache.body);

  try {
    const res = await fetch(`https://github.com/users/${GITHUB_USERNAME}/contributions`, {
      headers: { "User-Agent": "adriane-portfolio", Accept: "text/html" },
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`GitHub responded ${res.status}`);

    const contributions = parseCalendar(await res.text());
    if (contributions.length === 0) throw new Error("Could not parse contribution calendar");

    const body = JSON.stringify({ contributions, fetchedAt: new Date().toISOString() });
    cache = { at: Date.now(), body };
    return json(body);
  } catch (err) {
    console.error("GitHub contributions error:", err);
    if (cache) return json(cache.body);
    return json(JSON.stringify({ error: "Failed to load contributions" }), 502);
  }
}
