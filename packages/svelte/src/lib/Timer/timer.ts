import { formatDuration } from "../aviation/duration.js";

const MINUTE = 60_000;

export type TimerState = {
  /** "0:42 of 1:30", or "0:42" with no planned time. */
  text: string;
  /** The bar, in minutes: `value` is never more than `max`. Unset with no planned time. */
  bar?: { value: number; max: number };
  /** "At planned time" or "Over by 0:12"; unset before it. */
  badge?: string;
};

/**
 * What the timer shows at `now`, for a start (both in milliseconds) and an
 * optional planned length in minutes; nothing for a start that isn't a time.
 * Counts whole minutes since the start, so the planned time never shows
 * before it has come. A planned length that isn't over 0 is no plan.
 */
export function timerState(
  started: number,
  now: number,
  planned?: number,
): TimerState | undefined {
  const gone = Math.max(0, Math.floor((now - started) / MINUTE));
  if (!Number.isFinite(gone)) return undefined;
  const elapsed = formatDuration(gone, "clock");
  if (planned === undefined || !(planned > 0)) return { text: elapsed };
  return {
    text: `${elapsed} of ${formatDuration(planned, "clock")}`,
    bar: { value: Math.min(gone, planned), max: planned },
    badge: badge(gone - planned),
  };
}

function badge(over: number): string | undefined {
  if (over < 0) return undefined;
  if (over === 0) return "At planned time";
  return `Over by ${formatDuration(over, "clock")}`;
}
