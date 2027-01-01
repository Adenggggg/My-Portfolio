import { Suspense } from "react";
import { lazyDecoration, useHoliday } from "~/lib/holiday-context";

// Only downloaded on days that show a garland or a greeting.
const HolidayLayer = lazyDecoration(() => import("./HolidayLayer"));

/** Holiday touches for the whole site: a thin garland up top and a one-time greeting. */
export function Holidays() {
  const { active } = useHoliday();
  if (!active || !(active.decorate || active.phase === "day")) return null;
  return (
    <Suspense fallback={null}>
      <HolidayLayer active={active} />
    </Suspense>
  );
}
