import { formatDuration } from "../aviation/duration.js";

const MINUTE = 60_000;

/** How far along the timer is: short of the planned time, at it, or past it. */
export type TimerPhase = "none" | "before" | "at" | "over";

export type TimerState = {
  phase: TimerPhase;
  /** Time gone, as "0:42". */
  elapsed: string;
  /** The bar's value: minutes gone, never more than planned. */
  value: number;
  /** "0:42 of 1:30", or "0:42" with no planned time. */
  text: string;
  /** Minutes past the planned time; unset before it, 0 at it. */
  over?: number;
  /** "At planned time" or "Over by 0:12"; unset before it. */
  badge?: string;
};

/**
 * What the timer shows at `now`, for a start (both in milliseconds) and an
 * optional planned length in minutes. Counts whole clock minutes, so it
 * changes exactly when the minute turns.
 */
export function timerState(
  started: number,
  now: number,
  planned?: number,
): TimerState {
  const gone = Math.max(
    0,
    Math.floor(now / MINUTE) - Math.floor(started / MINUTE),
  );
  const elapsed = formatDuration(gone, "clock");
  if (planned === undefined) {
    return { phase: "none", elapsed, value: gone, text: elapsed };
  }
  const text = `${elapsed} of ${formatDuration(planned, "clock")}`;
  const value = Math.min(gone, planned);
  if (gone < planned) return { phase: "before", elapsed, value, text };
  const over = gone - planned;
  return {
    phase: over === 0 ? "at" : "over",
    elapsed,
    value,
    text,
    over,
    badge:
      over === 0
        ? "At planned time"
        : `Over by ${formatDuration(over, "clock")}`,
  };
}
