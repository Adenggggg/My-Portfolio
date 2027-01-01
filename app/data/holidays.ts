/**
 * Philippine holidays the site celebrates, January to December.
 *
 * National holidays follow Republic Act No. 9492 and the yearly proclamation
 * (Proclamation No. 1427, s. 2026 for 2027). Local ones cover the Province of
 * Bulacan (RA 7449, RA 11443, Proclamation No. 117 s. 2001 and the yearly
 * local proclamations, such as Nos. 1590 and 1593 for early 2027) and the
 * Municipality of Bulakan.
 *
 * Each year, when Malacañang publishes the new list: add moved or extra dates
 * to MOVED_HOLIDAYS, proclaimed Eid dates to PROCLAIMED_EID, and a kindIn
 * entry for any holiday whose classification changed.
 */

export type HolidayKind =
  | "regular"
  | "special"
  | "special-working"
  /** Special (non-working) day in the Province of Bulacan. */
  | "bulacan"
  /** Special working holiday in the Province of Bulacan. */
  | "bulacan-working"
  /** Town fiesta of the Municipality of Bulakan. */
  | "bulakan";

export type HolidayTheme =
  | "new-year"
  | "republic"
  | "ople"
  | "lunar"
  | "edsa"
  | "eid"
  | "holy-week"
  | "valor"
  | "labor"
  | "independence"
  | "fiesta"
  | "ninoy"
  | "heroes"
  | "plaridel"
  | "malolos"
  | "undas"
  | "goyo"
  | "bonifacio"
  | "immaculate"
  | "christmas"
  | "rizal";

export type DateRule =
  | { month: number; day: number }
  /** Days from Easter Sunday. */
  | { easter: number }
  /** Last Monday of the month. */
  | { lastMonday: number }
  | { lunarNewYear: true }
  /** Day of the Islamic (Hijri) calendar: [month, day]. */
  | { hijri: [number, number] };

export type HolidayDefinition = {
  id: string;
  name: string;
  /** Filipino name, when it differs from `name`. */
  local?: string;
  rule: DateRule;
  kind: HolidayKind;
  /** Classification for a given year, when that year's proclamation differs. */
  kindIn?: Record<number, HolidayKind>;
  theme: HolidayTheme;
  emoji: string;
  greeting: string;
  /**
   * Subline under the greeting. Placeholders: {nth} ordinal anniversary ("129th"),
   * {years} plain count, {year} the year, {next} the year after, {animal} zodiac.
   */
  note: string;
  /** Year of the event being remembered, for {nth} and {years}. */
  since?: number;
  /** Days before the date that Adeng starts dressing up for it. */
  lead?: number;
  /** Days after the date that the theme stays on. */
  trail?: number;
  /** Keep the page decorated through the lead-up and tail too, not just on the day. */
  season?: boolean;
  /** Date is calculated until a proclamation fixes it. */
  estimated?: boolean;
};

export const HOLIDAYS: HolidayDefinition[] = [
  {
    id: "new-years-day",
    name: "New Year's Day",
    local: "Bagong Taon",
    rule: { month: 1, day: 1 },
    kind: "regular",
    theme: "new-year",
    emoji: "🎆",
    greeting: "Manigong Bagong Taon!",
    note: "Happy New Year! Here's to a bright {year}.",
  },
  {
    id: "first-republic-day",
    name: "First Philippine Republic Day",
    rule: { month: 1, day: 23 },
    kind: "bulacan-working",
    kindIn: { 2027: "bulacan" },
    theme: "republic",
    emoji: "🇵🇭",
    greeting: "Mabuhay ang Republika!",
    note: "{nth} anniversary of the First Philippine Republic, inaugurated at Barasoain Church in Malolos, Bulacan.",
    since: 1899,
    lead: 1,
  },
  {
    id: "blas-ople-day",
    name: "Blas F. Ople Day",
    rule: { month: 2, day: 3 },
    kind: "bulacan",
    theme: "ople",
    emoji: "📰",
    greeting: "Happy Blas F. Ople Day!",
    note: "Remembering Bulacan's Blas F. Ople — journalist, labor secretary and Senate President — on his {nth} birth anniversary.",
    since: 1927,
    lead: 1,
  },
  {
    id: "chinese-new-year",
    name: "Chinese New Year",
    local: "Bagong Taon ng mga Tsino",
    rule: { lunarNewYear: true },
    kind: "special",
    theme: "lunar",
    emoji: "🧧",
    greeting: "Kung Hei Fat Choi!",
    note: "Happy Lunar New Year! Welcome to the Year of the {animal}.",
    lead: 2,
    trail: 1,
  },
  {
    id: "edsa-anniversary",
    name: "EDSA People Power Anniversary",
    rule: { month: 2, day: 25 },
    kind: "special-working",
    theme: "edsa",
    emoji: "🕊️",
    greeting: "Remembering EDSA",
    note: "{nth} anniversary of the 1986 People Power Revolution.",
    since: 1986,
  },
  {
    id: "eidl-fitr",
    name: "Eid'l Fitr",
    local: "Pagtatapos ng Ramadan",
    rule: { hijri: [10, 1] },
    kind: "regular",
    theme: "eid",
    emoji: "🌙",
    greeting: "Eid Mubarak!",
    note: "Warm wishes to our Muslim brothers and sisters as Ramadan comes to a close.",
    lead: 1,
    trail: 1,
    estimated: true,
  },
  {
    id: "maundy-thursday",
    name: "Maundy Thursday",
    local: "Huwebes Santo",
    rule: { easter: -3 },
    kind: "regular",
    theme: "holy-week",
    emoji: "🌿",
    greeting: "Blessed Holy Week",
    note: "Maundy Thursday — a day for prayer, reflection and family.",
    lead: 4,
  },
  {
    id: "good-friday",
    name: "Good Friday",
    local: "Biyernes Santo",
    rule: { easter: -2 },
    kind: "regular",
    theme: "holy-week",
    emoji: "🌿",
    greeting: "Blessed Holy Week",
    note: "Good Friday — a quiet day of prayer and reflection.",
  },
  {
    id: "black-saturday",
    name: "Black Saturday",
    local: "Sabado de Gloria",
    rule: { easter: -1 },
    kind: "special",
    theme: "holy-week",
    emoji: "🌿",
    greeting: "Blessed Holy Week",
    note: "Black Saturday — a quiet vigil before Easter Sunday.",
  },
  {
    id: "araw-ng-kagitingan",
    name: "Araw ng Kagitingan",
    local: "Day of Valor",
    rule: { month: 4, day: 9 },
    kind: "regular",
    theme: "valor",
    emoji: "🎖️",
    greeting: "Maligayang Araw ng Kagitingan!",
    note: "Honoring the courage of the defenders of Bataan, {years} years on.",
    since: 1942,
    lead: 2,
  },
  {
    id: "labor-day",
    name: "Labor Day",
    local: "Araw ng Paggawa",
    rule: { month: 5, day: 1 },
    kind: "regular",
    theme: "labor",
    emoji: "🛠️",
    greeting: "Happy Labor Day!",
    note: "Saludo sa bawat manggagawang Pilipino — here's to every Filipino worker.",
    lead: 1,
  },
  {
    id: "eidl-adha",
    name: "Eid'l Adha",
    local: "Pista ng Sakripisyo",
    rule: { hijri: [12, 10] },
    kind: "regular",
    theme: "eid",
    emoji: "🌙",
    greeting: "Eid Mubarak!",
    note: "Warm wishes to our Muslim brothers and sisters on the Feast of Sacrifice.",
    lead: 1,
    trail: 1,
    estimated: true,
  },
  {
    id: "independence-day",
    name: "Independence Day",
    local: "Araw ng Kalayaan",
    rule: { month: 6, day: 12 },
    kind: "regular",
    theme: "independence",
    emoji: "🇵🇭",
    greeting: "Maligayang Araw ng Kalayaan!",
    note: "{years} years of Philippine independence. Mabuhay ang Pilipinas!",
    since: 1898,
    // National Flag Days run from May 28 to June 12.
    lead: 15,
    season: true,
  },
  {
    id: "bulacan-founding-anniversary",
    name: "Bulacan Founding Anniversary",
    local: "Araw ng Bulacan",
    rule: { month: 8, day: 15 },
    kind: "bulacan",
    theme: "fiesta",
    emoji: "🎉",
    greeting: "Maligayang Kaarawan, Bulacan!",
    note: "{years} years of Bulacan. Proud Bulakenyo here!",
    since: 1578,
    lead: 2,
  },
  {
    id: "bulakan-town-fiesta",
    name: "Bulakan Town Fiesta",
    local: "Pista ng Bulakan",
    rule: { month: 8, day: 15 },
    kind: "bulakan",
    theme: "fiesta",
    emoji: "🎊",
    greeting: "Maligayang Pista, Bulakan!",
    note: "Feast of Nuestra Señora de la Asunción, patroness of Bulakan.",
    lead: 2,
  },
  {
    id: "ninoy-aquino-day",
    name: "Ninoy Aquino Day",
    rule: { month: 8, day: 21 },
    kind: "special",
    theme: "ninoy",
    emoji: "🇵🇭",
    greeting: "Remembering Ninoy Aquino",
    note: "“The Filipino is worth dying for.” — {nth} anniversary of his death.",
    since: 1983,
  },
  {
    id: "national-heroes-day",
    name: "National Heroes Day",
    local: "Araw ng mga Bayani",
    rule: { lastMonday: 8 },
    kind: "regular",
    theme: "heroes",
    emoji: "🇵🇭",
    greeting: "Maligayang Araw ng mga Bayani!",
    note: "Saluting every Filipino hero, known and unknown.",
    lead: 1,
  },
  {
    id: "marcelo-del-pilar-day",
    name: "Marcelo H. del Pilar Day",
    rule: { month: 8, day: 30 },
    kind: "bulacan",
    theme: "plaridel",
    emoji: "🪶",
    greeting: "Gat Marcelo H. del Pilar Day",
    note: "Honoring Plaridel, Bulakan's own hero of the Propaganda Movement, on his {nth} birth anniversary.",
    since: 1850,
    lead: 1,
  },
  {
    id: "malolos-congress-anniversary",
    name: "Malolos Congress Anniversary",
    rule: { month: 9, day: 15 },
    kind: "bulacan",
    theme: "malolos",
    emoji: "📜",
    greeting: "Malolos Congress Day",
    note: "{nth} anniversary of the Malolos Congress at Barasoain Church, Bulacan.",
    since: 1898,
    lead: 1,
  },
  {
    id: "all-saints-day",
    name: "All Saints' Day",
    local: "Undas",
    rule: { month: 11, day: 1 },
    kind: "special",
    theme: "undas",
    emoji: "🕯️",
    greeting: "Remembering our loved ones",
    note: "All Saints' Day — a time to light a candle for those we hold dear.",
    lead: 1,
  },
  {
    id: "all-souls-day",
    name: "All Souls' Day",
    local: "Araw ng mga Kaluluwa",
    rule: { month: 11, day: 2 },
    kind: "special",
    theme: "undas",
    emoji: "🕯️",
    greeting: "Remembering our loved ones",
    note: "All Souls' Day — keeping our departed in our prayers.",
  },
  {
    id: "gregorio-del-pilar-day",
    name: "Gregorio del Pilar Day",
    rule: { month: 11, day: 14 },
    kind: "bulacan-working",
    theme: "goyo",
    emoji: "🎖️",
    greeting: "Gregorio del Pilar Day",
    note: "Remembering the “Boy General,” born in Bulakan, Bulacan, on his {nth} birth anniversary.",
    since: 1875,
    lead: 1,
  },
  {
    id: "bonifacio-day",
    name: "Bonifacio Day",
    local: "Araw ni Bonifacio",
    rule: { month: 11, day: 30 },
    kind: "regular",
    theme: "bonifacio",
    emoji: "🇵🇭",
    greeting: "Maligayang Araw ni Bonifacio!",
    note: "Honoring Andrés Bonifacio, Father of the Philippine Revolution, on his {nth} birth anniversary.",
    since: 1863,
    lead: 1,
  },
  {
    id: "immaculate-conception",
    name: "Feast of the Immaculate Conception",
    rule: { month: 12, day: 8 },
    kind: "special",
    theme: "immaculate",
    emoji: "🤍",
    greeting: "Blessed Feast of the Immaculate Conception",
    note: "Honoring Mary, principal patroness of the Philippines.",
  },
  {
    id: "christmas-eve",
    name: "Christmas Eve",
    local: "Bisperas ng Pasko",
    rule: { month: 12, day: 24 },
    kind: "special",
    theme: "christmas",
    emoji: "🎄",
    greeting: "Maligayang Pasko!",
    note: "Noche Buena na mamaya — Merry Christmas Eve!",
    // Simbang Gabi starts on December 16.
    lead: 8,
    season: true,
  },
  {
    id: "christmas-day",
    name: "Christmas Day",
    local: "Pasko",
    rule: { month: 12, day: 25 },
    kind: "regular",
    theme: "christmas",
    emoji: "🎄",
    greeting: "Maligayang Pasko!",
    note: "Merry Christmas from Adriane and Adeng!",
    trail: 3,
    season: true,
  },
  {
    id: "rizal-day",
    name: "Rizal Day",
    local: "Araw ni Rizal",
    rule: { month: 12, day: 30 },
    kind: "regular",
    theme: "rizal",
    emoji: "📖",
    greeting: "Remembering Dr. José Rizal",
    note: "Honoring our national hero, {years} years after his martyrdom in Bagumbayan.",
    since: 1896,
    lead: 1,
  },
  {
    id: "last-day-of-the-year",
    name: "Last Day of the Year",
    local: "Bisperas ng Bagong Taon",
    rule: { month: 12, day: 31 },
    kind: "special",
    theme: "new-year",
    emoji: "🎆",
    greeting: "Happy New Year's Eve!",
    note: "Polka dots on, twelve round fruits ready — salubong na sa {next}!",
  },
];

/**
 * Dates a proclamation moved, added or cancelled, by year. A holiday id maps to
 * its new date, or to null when it is not observed that year.
 */
export const MOVED_HOLIDAYS: Record<number, Record<string, string | null>> = {};

/**
 * Eid dates proclaimed by Malacañang. Years without an entry use the
 * Umm al-Qura calendar, which can land a day or two before the Philippine date.
 */
export const PROCLAIMED_EID: Record<number, { fitr?: string; adha?: string }> = {
  2025: { fitr: "2025-04-01", adha: "2025-06-06" },
  2026: { fitr: "2026-03-20" },
};

/** First day of the Chinese lunar year (Purple Mountain Observatory dates). */
export const LUNAR_NEW_YEAR: Record<number, string> = {
  2025: "01-29", 2026: "02-17", 2027: "02-06", 2028: "01-26", 2029: "02-13", 2030: "02-03", 2031: "01-23",
  2032: "02-11", 2033: "01-31", 2034: "02-19", 2035: "02-08", 2036: "01-28", 2037: "02-15", 2038: "02-04",
  2039: "01-24", 2040: "02-12", 2041: "02-01", 2042: "01-22", 2043: "02-10", 2044: "01-30", 2045: "02-17",
};

export const KIND_LABELS: Record<HolidayKind, string> = {
  regular: "Regular holiday",
  special: "Special non-working day",
  "special-working": "Special working day",
  bulacan: "Bulacan holiday",
  "bulacan-working": "Bulacan special working holiday",
  bulakan: "Bulakan town fiesta",
};

export type HolidayDecor = "lights" | "sparkles" | "banderitas" | "flags" | "lanterns" | "crescents" | "ribbon";

export type ThemeStyle = {
  /** Garland along the top of the page, shown on the day itself. */
  decor?: HolidayDecor;
  /** Two colors for the greeting card's accent. */
  accent: [string, string];
  /** What Adeng has on, for his answer in the chat ("That's why I've got …"). */
  outfit: string;
};

export const THEME_STYLES: Record<HolidayTheme, ThemeStyle> = {
  "new-year": {
    decor: "sparkles",
    accent: ["#f5c542", "#e879f9"],
    outfit: "a polka-dot jacket, a party hat and a torotot (round shapes bring a prosperous year!)",
  },
  republic: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "a rayadillo uniform, like the soldiers of the First Republic" },
  ople: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "a barong and today's newspaper" },
  lunar: { decor: "lanterns", accent: ["#d62828", "#f2b632"], outfit: "a red Chinese-style jacket with gold knot buttons, plus a lantern" },
  edsa: { decor: "ribbon", accent: ["#0038a8", "#fcd116"], outfit: "flowers, like the ones handed to soldiers at EDSA in 1986" },
  eid: { decor: "crescents", accent: ["#16a34a", "#f5c542"], outfit: "a crescent-moon lantern" },
  "holy-week": { accent: ["#7c6f9b", "#c9d67a"], outfit: "a woven palaspas" },
  valor: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "a barong Tagalog and the Philippine flag" },
  labor: { accent: ["#ff7b1c", "#facc15"], outfit: "a hi-vis safety vest and a trusty wrench" },
  independence: { decor: "flags", accent: ["#0038a8", "#ce1126"], outfit: "a flag-inspired jacket, with the Philippine flag in hand" },
  fiesta: { decor: "banderitas", accent: ["#f97316", "#ec4899"], outfit: "fiesta balloons" },
  ninoy: { decor: "ribbon", accent: ["#0038a8", "#fcd116"], outfit: "the Philippine flag" },
  heroes: { decor: "ribbon", accent: ["#c8102e", "#0038a8"], outfit: "a Katipunero's white camisa and red pañuelo, plus the Philippine flag" },
  plaridel: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "an ilustrado's coat and bow tie, with a quill — Plaridel was a writer" },
  malolos: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "a barong and a copy of the Malolos Constitution" },
  undas: { accent: ["#f59e0b", "#a78bfa"], outfit: "a candle for our loved ones" },
  goyo: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "a rayadillo uniform for the Boy General" },
  bonifacio: { decor: "ribbon", accent: ["#c8102e", "#f8fafc"], outfit: "a Katipunero's camisa and pañuelo, with the Katipunan flag" },
  immaculate: { accent: ["#60a5fa", "#e0e7ff"], outfit: "a white lily" },
  christmas: { decor: "lights", accent: ["#e63946", "#22c55e"], outfit: "a Santa beanie and a parol" },
  rizal: { decor: "ribbon", accent: ["#0038a8", "#ce1126"], outfit: "Rizal's black coat and bow tie, with a copy of Noli Me Tángere" },
};
