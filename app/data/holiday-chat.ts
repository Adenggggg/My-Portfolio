import { THEME_STYLES } from "~/data/holidays";
import { formatHolidayDate, nextHoliday, type ActiveHoliday } from "~/lib/holidays";

/** Suggested question while Adeng is dressed up. */
export const HOLIDAY_QUESTION = "Why are you dressed up?";

const ASKS_ABOUT_HOLIDAYS =
  /\b(holidays?|occasion|okasyon|outfits?|costumes?|dressed|wearing|suot|damit|celebrat\w*|pista|fiesta|piyesta)\b/i;

// Flag emoji render as two letters on Windows, so running text leaves them out.
const emojiSuffix = (emoji: string) => (/\p{Regional_Indicator}/u.test(emoji) ? "" : ` ${emoji}`);

// "Regular holiday" reads "a regular holiday" mid-sentence; place names keep their capitals.
const inSentence = (label: string) => label.replace(/^(Regular|Special)/, (word) => word.toLowerCase());

/** What Adeng says when he pops up on or around a holiday. */
export function holidayPopLine({ phase, days, holiday }: ActiveHoliday): string {
  const emoji = emojiSuffix(holiday.emoji);
  if (phase === "day") return `${holiday.greeting}${emoji}`;
  if (phase === "trail") return `Still celebrating ${holiday.name}!${emoji}`;
  if (holiday.theme === "christmas") return `${days + 1} days to Christmas!${emoji}`;
  if (holiday.theme === "holy-week") return days === 4 ? `Happy Palm Sunday!${emoji}` : `Blessed Holy Week${emoji}`;
  return days === 1 ? `${holiday.name} is tomorrow!${emoji}` : `${days} days to ${holiday.name}!${emoji}`;
}

/** Adeng's answer to questions about holidays and his outfit, or null for anything else. */
export function holidayAnswer(question: string, active: ActiveHoliday | null, today: string | null): string | null {
  if (!today || !ASKS_ABOUT_HOLIDAYS.test(question)) return null;

  const next = nextHoliday(today);
  const upcoming = next
    ? `The next one is **${next.name}** on ${formatHolidayDate(next.date)} (${inSentence(next.label)}).`
    : "";

  if (!active) return `No holiday today, so it's my usual beanie and jacket. ${upcoming} I'll dress up for it!`;

  const { phase, days, holiday, theme } = active;
  const outfit = THEME_STYLES[theme].outfit;
  const local = holiday.local ? ` (${holiday.local})` : "";
  const moon = holiday.estimated ? " The exact date follows the moon sighting, so it can shift by a day." : "";
  let answer: string;

  if (phase === "day") {
    answer = `Today is **${holiday.name}**${local}, a ${inSentence(holiday.label)}. ${holiday.note}\n\nThat's why I've got ${outfit}!`;
    const others = active.today.filter((h) => h.id !== holiday.id);
    if (others.length) answer += `\n\nAlso today: ${others.map((h) => `**${h.name}**`).join(" and ")}.`;
  } else if (phase === "lead") {
    const when = days === 1 ? "tomorrow" : `in ${days} days`;
    answer = `**${holiday.name}**${local} is ${when}, on ${formatHolidayDate(holiday.date)}. I've already got ${outfit}!${moon}`;
  } else {
    answer = `We just celebrated **${holiday.name}**${local} on ${formatHolidayDate(holiday.date)}, so I've still got ${outfit}.`;
  }

  if (next && next.id !== holiday.id && next.date !== holiday.date) answer += `\n\n${upcoming}`;
  return answer;
}
