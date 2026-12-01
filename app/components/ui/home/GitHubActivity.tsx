import { useEffect, useMemo, useRef, useState } from "react";
import { SectionHeading } from "~/components/ui/SectionHeading";
import { GITHUB_USERNAME } from "~/data/social-links";
import { useContributions, type ContributionDay } from "~/hooks/useContributions";
import { useAnimatedCount } from "~/hooks/useAnimatedCount";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

const LEVEL_BG = [
  "var(--bg-card3)",
  "color-mix(in srgb, var(--brand-2) 30%, var(--bg-card3))",
  "color-mix(in srgb, var(--brand-2) 55%, var(--bg-card3))",
  "color-mix(in srgb, var(--brand-2) 80%, var(--bg-card3))",
  "var(--brand-2)",
];

function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDate(iso: string) {
  return parseDate(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function computeStats(days: ContributionDay[]) {
  const total = days.reduce((s, d) => s + d.count, 0);
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) current++;
    else if (i === days.length - 1) continue;
    else break;
  }
  const best = days.reduce((b, d) => (d.count > b.count ? d : b), days[0]);
  return { total, longest, current, best };
}

function toWeeks(days: ContributionDay[]) {
  const padded: (ContributionDay | null)[] = [...Array(parseDate(days[0].date).getDay()).fill(null), ...days];
  const weeks: (ContributionDay | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
  return weeks;
}

function StatTile({ label, value, suffix, hint }: { label: string; value: number; suffix?: string; hint?: string }) {
  const count = useAnimatedCount(value);
  return (
    <div className="rounded-xl px-4 py-3" style={{ border: "1px solid var(--border-col)", background: "var(--bg-card2)" }}>
      <p className="font-mono text-[10px] uppercase tracking-[0.16em]" style={{ color: "var(--text-3)" }}>
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "var(--text-1)" }}>
        {count}
        {suffix && <span className="ml-1 text-sm font-normal" style={{ color: "var(--text-3)", fontFamily: "inherit" }}>{suffix}</span>}
      </p>
      {hint && (
        <p className="mt-0.5 truncate text-[11px]" style={{ color: "var(--text-4)" }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function useTimeAgo(timestamp: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);
  if (!timestamp) return null;
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000));
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.round(seconds / 60)}m ago`;
}

export function GitHubActivity() {
  const { days, failed, updatedAt } = useContributions(GITHUB_USERNAME);
  const updated = useTimeAgo(updatedAt);
  const scroller = useRef<HTMLDivElement>(null);
  const scrolledToEnd = useRef(false);
  const [tip, setTip] = useState<{ x: number; y: number; align: "left" | "center" | "right"; day: ContributionDay } | null>(null);

  const data = useMemo(() => {
    if (!days?.length) return null;
    const weeks = toWeeks(days);
    let prev = -1;
    const monthLabels = weeks.map((w) => {
      const month = parseDate(w.find(Boolean)!.date).getMonth();
      if (month === prev) return "";
      prev = month;
      return MONTHS[month];
    });
    monthLabels.forEach((m, i) => {
      if (m && monthLabels.slice(i + 1, i + 3).some(Boolean)) monthLabels[i] = "";
    });
    return { weeks, monthLabels, stats: computeStats(days), today: days[days.length - 1].date };
  }, [days]);

  useEffect(() => {
    if (!data || !scroller.current || scrolledToEnd.current) return;
    scroller.current.scrollLeft = scroller.current.scrollWidth;
    scrolledToEnd.current = true;
  }, [data]);

  const profile = `https://github.com/${GITHUB_USERNAME}`;

  return (
    <section className="py-24">
      <SectionHeading sub="04 — building in public">GitHub activity.</SectionHeading>

      <div
        data-reveal
        className="spotlight relative overflow-hidden rounded-3xl p-5 md:p-8"
        style={{ border: "1px solid var(--border-col)", background: "var(--bg-card)", boxShadow: "var(--shadow-card)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl"
              style={{ border: "1px solid var(--border-col)", background: "var(--bg-card2)", color: "var(--text-1)" }}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
                Contributions in the last year
              </p>
              <p className="flex flex-wrap items-center gap-x-2 font-mono text-[11px]" style={{ color: "var(--text-3)" }}>
                @{GITHUB_USERNAME}
                <span aria-hidden>·</span>
                <span className="flex items-center gap-1.5" aria-live="polite">
                  <span className="relative flex h-1.5 w-1.5">
                    {updated && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
                    <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${updated ? "bg-emerald-400" : "bg-amber-400"}`} />
                  </span>
                  {updated ? `Live · updated ${updated}` : "Syncing…"}
                </span>
              </p>
            </div>
          </div>
          <a href={profile} target="_blank" rel="noreferrer" className="btn btn-secondary px-4 py-2 text-xs">
            View on GitHub
            <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 17L17 7M17 7H8M17 7v9" />
            </svg>
          </a>
        </div>

        {failed ? (
          <p className="py-16 text-center text-sm" style={{ color: "var(--text-3)" }}>
            Couldn&apos;t load contributions right now —{" "}
            <a href={profile} target="_blank" rel="noreferrer" className="underline" style={{ color: "var(--brand)" }}>
              see them on GitHub
            </a>
            .
          </p>
        ) : !data ? (
          <div className="mt-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-[74px] animate-pulse rounded-xl" style={{ background: "var(--bg-card2)" }} />
              ))}
            </div>
            <div className="h-36 animate-pulse rounded-xl" style={{ background: "var(--bg-card2)" }} />
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatTile label="Contributions" value={data.stats.total} />
              <StatTile label="Current streak" value={data.stats.current} suffix={data.stats.current === 1 ? "day" : "days"} />
              <StatTile label="Longest streak" value={data.stats.longest} suffix={data.stats.longest === 1 ? "day" : "days"} />
              <StatTile
                label="Best day"
                value={data.stats.best.count}
                hint={parseDate(data.stats.best.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              />
            </div>

            <div ref={scroller} className="relative mt-6 overflow-x-auto pb-2" onMouseLeave={() => setTip(null)}>
              <div className="min-w-[680px]">
                <div
                  className="grid gap-[3px]"
                  style={{ gridTemplateColumns: `28px repeat(${data.weeks.length}, minmax(0, 1fr))` }}
                >
                  <span />
                  {data.monthLabels.map((m, i) => (
                    <span key={i} className="relative h-4">
                      {m && (
                        <span className="absolute left-0 top-0 whitespace-nowrap font-mono text-[10px]" style={{ color: "var(--text-3)" }}>
                          {m}
                        </span>
                      )}
                    </span>
                  ))}

                  {DAY_LABELS.map((label, row) => (
                    <div key={row} className="contents">
                      <span className="flex items-center font-mono text-[10px]" style={{ color: "var(--text-3)" }}>
                        {label}
                      </span>
                      {data.weeks.map((week, col) => {
                        const day = week[row];
                        if (!day) return <span key={col} />;
                        const isToday = day.date === data.today;
                        return (
                          <span
                            key={col}
                            className="contrib-cell aspect-square rounded-[3px] transition-transform duration-150 hover:scale-125"
                            style={{
                              background: LEVEL_BG[day.level],
                              outline: isToday
                                ? "1.5px solid var(--brand)"
                                : day.level === 0
                                  ? "1px solid var(--border-col)"
                                  : "none",
                              outlineOffset: isToday ? "1px" : "-1px",
                              ["--cd" as string]: `${col * 14}ms`,
                            }}
                            onMouseEnter={(e) => {
                              const box = scroller.current!.getBoundingClientRect();
                              const r = e.currentTarget.getBoundingClientRect();
                              const x = r.left - box.left + scroller.current!.scrollLeft + r.width / 2;
                              const fromRight = box.right - r.right;
                              const align = fromRight < 140 ? "right" : r.left - box.left < 140 ? "left" : "center";
                              setTip({ x, y: r.top - box.top, align, day });
                            }}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>

              {tip && (
                <div
                  className={`pointer-events-none absolute z-10 -translate-y-full whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] shadow-lg ${
                    tip.align === "right" ? "-translate-x-[calc(100%-8px)]" : tip.align === "left" ? "-translate-x-2" : "-translate-x-1/2"
                  }`}
                  style={{ left: tip.x, top: tip.y - 6, background: "var(--btn-bg)", color: "var(--btn-text)" }}
                >
                  <strong>{tip.day.count === 0 ? "No" : tip.day.count} contribution{tip.day.count === 1 ? "" : "s"}</strong>{" "}
                  {tip.day.date === data.today ? "today" : `on ${formatDate(tip.day.date)}`}
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px]" style={{ color: "var(--text-3)" }}>
              <span>Hover a square to see the day · today is outlined.</span>
              <span className="flex items-center gap-1.5">
                Less
                {LEVEL_BG.map((bg, i) => (
                  <span
                    key={i}
                    className="h-3 w-3 rounded-[3px]"
                    style={{ background: bg, outline: i === 0 ? "1px solid var(--border-col)" : "none", outlineOffset: "-1px" }}
                  />
                ))}
                More
              </span>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
