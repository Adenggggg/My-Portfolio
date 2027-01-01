import {
  HOLIDAYS,
  KIND_LABELS,
  LUNAR_NEW_YEAR,
  MOVED_HOLIDAYS,
  PROCLAIMED_EID,
  THEME_STYLES,
  type DateRule,
  type HolidayDefinition,
  type HolidayKind,
  type HolidayTheme,
} from "~/data/holidays";

export type Holiday = Omit<HolidayDefinition, "rule" | "kindIn"> & {
  /** Calendar date in Manila, YYYY-MM-DD. */
  date: string;
  label: string;
};

export type ActiveHoliday = {
  /** The Manila date this was worked out for. */
  date: string;
  /** "day" on the holiday itself, "lead" in the days before it, "trail" just after. */
  phase: "day" | "lead" | "trail";
  /** Days until (lead) or since (trail) the holiday; 0 on the day. */
  days: number;
  /** The holiday that sets the theme. */
  holiday: Holiday;
  /** Every holiday falling on `date`, most important first (empty outside the day). */
  today: Holiday[];
  theme: HolidayTheme;
  /** Whether the page decorations are on. */
  decorate: boolean;
};

const DAY = 86_400_000;
// Philippine Standard Time is UTC+8 all year (no daylight saving since 1990).
const MANILA_OFFSET = 8 * 3_600_000;

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const utc = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day);
const parse = (date: string) => Date.parse(`${date}T00:00:00Z`);

export const manilaToday = (now = Date.now()) => iso(now + MANILA_OFFSET);
export const msUntilManilaMidnight = (now = Date.now()) => DAY - ((now + MANILA_OFFSET) % DAY);
export const addDays = (date: string, days: number) => iso(parse(date) + days * DAY);
export const daysBetween = (from: string, to: string) => Math.round((parse(to) - parse(from)) / DAY);
export const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(parse(value));

/** Easter Sunday (Gregorian), via the anonymous computus. */
function easter(year: number) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return utc(year, month, day);
}

function lastMonday(year: number, month: number) {
  const last = Date.UTC(year, month, 0);
  return last - ((new Date(last).getUTCDay() + 6) % 7) * DAY;
}

// Umm al-Qura estimates, used only where Intl lacks the Islamic calendar.
const EID_FALLBACK: Record<number, { fitr: string[]; adha: string[] }> = {
  2027: { fitr: ["2027-03-09"], adha: ["2027-05-16"] },
  2028: { fitr: ["2028-02-26"], adha: ["2028-05-05"] },
  2029: { fitr: ["2029-02-14"], adha: ["2029-04-24"] },
  2030: { fitr: ["2030-02-04"], adha: ["2030-04-13"] },
  2031: { fitr: ["2031-01-24"], adha: ["2031-04-02"] },
  2032: { fitr: ["2032-01-14"], adha: ["2032-03-22"] },
  2033: { fitr: ["2033-01-03", "2033-12-23"], adha: ["2033-03-12"] },
  2034: { fitr: ["2034-12-12"], adha: ["2034-03-01"] },
  2035: { fitr: ["2035-12-01"], adha: ["2035-02-19"] },
  2036: { fitr: ["2036-11-19"], adha: ["2036-02-08"] },
};

let hijriFormat: Intl.DateTimeFormat | null | undefined;

function hijriFormatter() {
  if (hijriFormat !== undefined) return hijriFormat;
  try {
    const f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { timeZone: "UTC", month: "numeric", day: "numeric" });
    hijriFormat = f.resolvedOptions().calendar === "islamic-umalqura" ? f : null;
  } catch {
    hijriFormat = null;
  }
  return hijriFormat;
}

/** Gregorian dates in `year` that fall on a given Hijri month and day (a year can hold two). */
function hijriDates(year: number, month: number, day: number): string[] {
  const f = hijriFormatter();
  if (!f) {
    const fallback = EID_FALLBACK[year];
    return (month === 10 ? fallback?.fitr : fallback?.adha) ?? [];
  }
  const read = (ms: number) => {
    const parts = f.formatToParts(new Date(ms));
    const value = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    return [value("month"), value("day")] as const;
  };
  const start = utc(year, 1, 1);
  const end = utc(year + 1, 1, 1);
  const found: string[] = [];
  let cursor = start;
  // Jump by the average month length, then settle on the exact day.
  for (let round = 0; round < 3 && cursor < end; round++) {
    const [m, d] = read(cursor);
    const ahead = ((((month - m) * 29.53 + (day - d)) % 354.37) + 354.37) % 354.37;
    const guess = cursor + Math.round(ahead) * DAY;
    let match: number | null = null;
    for (const offset of [0, -1, 1, -2, 2, -3, 3]) {
      const [mm, dd] = read(guess + offset * DAY);
      if (mm === month && dd === day) {
        match = guess + offset * DAY;
        break;
      }
    }
    if (match === null || match >= end) break;
    if (match >= start) found.push(iso(match));
    cursor = match + 300 * DAY;
  }
  return found;
}

function datesFor(def: HolidayDefinition, year: number): string[] {
  const moved = MOVED_HOLIDAYS[year]?.[def.id];
  if (moved !== undefined) return moved ? [moved] : [];

  const rule: DateRule = def.rule;
  if ("month" in rule) return [iso(utc(year, rule.month, rule.day))];
  if ("easter" in rule) return [iso(easter(year) + rule.easter * DAY)];
  if ("lastMonday" in rule) return [iso(lastMonday(year, rule.lastMonday))];
  if ("lunarNewYear" in rule) return LUNAR_NEW_YEAR[year] ? [`${year}-${LUNAR_NEW_YEAR[year]}`] : [];

  const [month, day] = rule.hijri;
  const proclaimed = PROCLAIMED_EID[year]?.[month === 10 ? "fitr" : "adha"];
  return proclaimed ? [proclaimed] : hijriDates(year, month, day);
}

const ZODIAC = ["Monkey", "Rooster", "Dog", "Pig", "Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat"];

function ordinal(n: number) {
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}

function fill(text: string, year: number, since?: number) {
  const years = since === undefined ? 0 : year - since;
  return text
    .replaceAll("{nth}", ordinal(years))
    .replaceAll("{years}", String(years))
    .replaceAll("{year}", String(year))
    .replaceAll("{next}", String(year + 1))
    .replaceAll("{animal}", ZODIAC[year % 12]);
}

const PRIORITY: Record<HolidayKind, number> = {
  regular: 0,
  special: 1,
  bulacan: 2,
  bulakan: 3,
  "bulacan-working": 4,
  "special-working": 5,
};

const byImportance = (a: Holiday, b: Holiday) => PRIORITY[a.kind] - PRIORITY[b.kind];

const yearCache = new Map<number, Holiday[]>();

/** Every holiday in a calendar year, in date order. */
export function holidaysInYear(year: number): Holiday[] {
  const cached = yearCache.get(year);
  if (cached) return cached;

  const list: Holiday[] = [];
  for (const def of HOLIDAYS) {
    const { rule: _rule, kindIn, ...rest } = def;
    const kind = kindIn?.[year] ?? def.kind;
    for (const date of datesFor(def, year)) {
      list.push({
        ...rest,
        kind,
        date,
        label: KIND_LABELS[kind],
        greeting: fill(def.greeting, year, def.since),
        note: fill(def.note, year, def.since),
      });
    }
  }
  list.sort((a, b) => a.date.localeCompare(b.date) || byImportance(a, b));
  yearCache.set(year, list);
  return list;
}

const around = (year: number) => [year - 1, year, year + 1].flatMap(holidaysInYear);

/**
 * What to celebrate on a Manila date: the holiday itself, or the lead-up to or
 * tail of one nearby. Returns null on ordinary days.
 */
export function resolveHoliday(date: string): ActiveHoliday | null {
  const year = Number(date.slice(0, 4));
  const all = around(year);

  const today = all.filter((h) => h.date === date).sort(byImportance);
  if (today.length) {
    const holiday = today[0];
    return { date, phase: "day", days: 0, holiday, today, theme: holiday.theme, decorate: !!THEME_STYLES[holiday.theme].decor };
  }

  let best: { holiday: Holiday; phase: "lead" | "trail"; days: number; score: number } | null = null;
  for (const holiday of all) {
    const until = daysBetween(date, holiday.date);
    const candidate =
      until > 0 && until <= (holiday.lead ?? 0)
        ? { holiday, phase: "lead" as const, days: until, score: until }
        : until < 0 && -until <= (holiday.trail ?? 0)
          ? { holiday, phase: "trail" as const, days: -until, score: -until + 0.5 }
          : null;
    if (candidate && (!best || candidate.score < best.score)) best = candidate;
  }
  if (!best) return null;

  const { holiday, phase, days } = best;
  const decorate = !!holiday.season && !!THEME_STYLES[holiday.theme].decor;
  return { date, phase, days, holiday, today: [], theme: holiday.theme, decorate };
}

/** The next holiday strictly after `date`. */
export function nextHoliday(date: string): Holiday | null {
  const year = Number(date.slice(0, 4));
  return [...holidaysInYear(year), ...holidaysInYear(year + 1)].find((h) => h.date > date) ?? null;
}

/** The date of a holiday or theme, for previews: the next one on or after `from`. */
export function findHolidayDate(idOrTheme: string, from: string): string | null {
  const year = Number(from.slice(0, 4));
  const match = [...holidaysInYear(year), ...holidaysInYear(year + 1)].find(
    (h) => h.date >= from && (h.id === idOrTheme || h.theme === idOrTheme)
  );
  return match?.date ?? null;
}

/** "Friday, June 12" */
export function formatHolidayDate(date: string) {
  return new Date(parse(date)).toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}
