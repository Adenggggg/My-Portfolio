import { createContext, lazy, useContext, useEffect, useMemo, useState, type ComponentType } from "react";
import { useLocation } from "react-router";
import type { ActiveHoliday } from "~/lib/holidays";

type Kit = typeof import("./holiday-kit");

type HolidayState = {
  /** What is being celebrated right now, or null on an ordinary day. */
  active: ActiveHoliday | null;
  /** Adeng's first pop-up line on and around a holiday. */
  popLine: string | null;
  /** The extra chat suggestion while Adeng is dressed up. */
  question: string | null;
  /** Adeng's reply to a chat message about holidays, or null to leave it to the FAQ. */
  answer: (text: string) => string | null;
};

const HolidayContext = createContext<HolidayState>({
  active: null,
  popLine: null,
  question: null,
  answer: () => null,
});

const PREVIEW_KEY = "holiday-preview";

/**
 * Preview any holiday with ?holiday=christmas, a theme (?holiday=heroes) or a
 * date (?holiday=2027-06-10). It sticks for the tab; ?holiday=off clears it.
 */
function previewDate(kit: Kit, search: string, today: string): string | null {
  try {
    const param = new URLSearchParams(search).get("holiday");
    if (param !== null) {
      if (["", "off", "none"].includes(param)) sessionStorage.removeItem(PREVIEW_KEY);
      else sessionStorage.setItem(PREVIEW_KEY, param);
    }
    const value = sessionStorage.getItem(PREVIEW_KEY);
    if (!value) return null;
    return kit.isIsoDate(value) ? value : kit.findHolidayDate(value, today);
  } catch {
    return null;
  }
}

export function HolidayProvider({ children }: { children: React.ReactNode }) {
  const { search } = useLocation();
  const [kit, setKit] = useState<Kit | null>(null);
  const [day, setDay] = useState<{ today: string; active: ActiveHoliday | null } | null>(null);

  // Loaded once the page is interactive. If it can't be fetched, the site
  // simply stays undecorated.
  useEffect(() => {
    let live = true;
    import("./holiday-kit").then(
      (mod) => live && setKit(mod),
      () => {}
    );
    return () => {
      live = false;
    };
  }, []);

  // Worked out in the browser, on Philippine time, so the server-rendered page
  // never disagrees with the visitor's. Re-checked at Manila midnight.
  useEffect(() => {
    if (!kit) return;
    let timer = 0;
    const evaluate = () => {
      const real = kit.manilaToday();
      const today = previewDate(kit, search, real) ?? real;
      setDay((prev) => (prev?.today === today ? prev : { today, active: kit.resolveHoliday(today) }));
      window.clearTimeout(timer);
      timer = window.setTimeout(evaluate, kit.msUntilManilaMidnight() + 1000);
    };
    evaluate();

    const onVisible = () => document.visibilityState === "visible" && evaluate();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [kit, search]);

  const active = day?.active ?? null;

  useEffect(() => {
    const root = document.documentElement;
    if (active?.decorate) root.setAttribute("data-holiday", active.theme);
    else root.removeAttribute("data-holiday");
  }, [active]);

  const value = useMemo<HolidayState>(
    () => ({
      active,
      popLine: kit && active ? kit.holidayPopLine(active) : null,
      question: kit && active ? kit.HOLIDAY_QUESTION : null,
      answer: (text) => (kit && day ? kit.holidayAnswer(text, active, day.today) : null),
    }),
    [kit, day, active]
  );

  return <HolidayContext.Provider value={value}>{children}</HolidayContext.Provider>;
}

export const useHoliday = () => useContext(HolidayContext);

/**
 * React.lazy for holiday decoration. If the download fails (offline, or a tab
 * left open across a deploy) it shows nothing rather than the error page.
 */
export function lazyDecoration<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() => load().catch(() => ({ default: (() => null) as unknown as T })));
}
