import { useEffect, useState } from "react";

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

type Payload = { contributions: ContributionDay[] };

const REFRESH_MS = 60_000;
const STORAGE_KEY = "gh-contributions-last";

async function fetchLive(username: string): Promise<ContributionDay[]> {
  try {
    const res = await fetch("/api/github-contributions", { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as Payload;
    if (Array.isArray(data?.contributions) && data.contributions.length) return data.contributions;
    throw new Error("empty");
  } catch {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as Payload;
    if (!Array.isArray(data?.contributions)) throw new Error("bad payload");
    return data.contributions;
  }
}

export function useContributions(username: string) {
  const [days, setDays] = useState<ContributionDay[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setDays(JSON.parse(saved) as ContributionDay[]);
    } catch {}

    const refresh = () => {
      if (document.hidden) return;
      fetchLive(username)
        .then((fresh) => {
          if (cancelled) return;
          setDays(fresh);
          setFailed(false);
          setUpdatedAt(Date.now());
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
          } catch {}
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };

    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    const onVisible = () => !document.hidden && refresh();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [username]);

  return { days, failed: failed && !days, updatedAt };
}
