/** Where the moon is in its month, so the one in the water matches the one outside. */

/** Days from one new moon to the next. */
const MONTH = 29.530588853;
/** A known new moon: 6 January 2000, 18:14 UTC. */
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

/** 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter. */
export function moonPhase(date: Date) {
  const months = (date.getTime() - NEW_MOON) / 86_400_000 / MONTH;
  return months - Math.floor(months);
}
