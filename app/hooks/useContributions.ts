import { useEffect, useState } from "react";
import { fetchGitHubCached } from "~/lib/github-cache";

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

type ApiResponse = { total: Record<string, number>; contributions: ContributionDay[] };

/** Last year of GitHub contributions (public API — GitHub's own needs an auth token). */
export function useContributions(username: string) {
  const [days, setDays] = useState<ContributionDay[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchGitHubCached<ApiResponse>(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
      .then((d) => {
        if (cancelled) return;
        if (Array.isArray(d?.contributions)) setDays(d.contributions);
        else setFailed(true);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [username]);

  return { days, failed };
}
