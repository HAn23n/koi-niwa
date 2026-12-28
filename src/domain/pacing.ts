/** When to draw, and how much time each picture stands for. Pure arithmetic, so it can be tested without a screen. */

export type FrameLimit = 'auto' | '30' | 'max';

const SAMPLES = 24;

/**
 * How many screen refreshes each picture stays up. A picture that always stays the same number of refreshes looks
 * smooth at 60 a second; one that stays now two, now three looks jerky even at 100.
 */
export function refreshesPerFrame(hz: number, limit: FrameLimit) {
  if (limit === 'max') return 1;
  if (limit === '30') return Math.max(1, Math.round(hz / 30));
  return Math.max(1, Math.floor((hz + 15) / 60));
}

export function createPacer() {
  let gaps: number[] = [],
    next = 0,
    ticks = 0,
    period = 1 / 60,
    owed = 0;
  return {
    /** Tells the pacer that the screen refreshed. Answers whether to draw now. */
    tick(gap: number, limit: FrameLimit) {
      if (gap > 0.002 && gap < 0.1) {
        gaps[next++ % SAMPLES] = gap;
        // The quicker gaps show the screen's own beat; the slow ones are frames that came late.
        if (next % 8 === 0) period = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 3)];
      }
      if (++ticks < refreshesPerFrame(1 / period, limit)) return false;
      ticks = 0;
      return true;
    },
    /**
     * Time to simulate for a picture. Timestamps wobble by a millisecond or two although the screen does not, so
     * the time is rounded to whole refreshes and what was rounded off is paid back slowly.
     */
    steady(elapsed: number) {
      const whole = Math.round(elapsed / period) * period;
      if (whole <= 0 || Math.abs(elapsed - whole) > period * 0.3) return elapsed;
      owed += elapsed - whole;
      const back = owed * 0.05;
      owed -= back;
      return whole + back;
    },
    reset() {
      gaps = [];
      next = ticks = owed = 0;
    },
    get hz() {
      return 1 / period;
    },
  };
}
