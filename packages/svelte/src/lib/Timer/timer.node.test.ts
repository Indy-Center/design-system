import { describe, expect, test } from "vitest";
import { timerState } from "./timer.ts";

const MINUTE = 60_000;
// A clock on the minute, so whole minutes are easy to read.
const START = Date.UTC(2026, 9, 20, 18, 0, 0);

describe("timerState", () => {
  test.each([
    // [what, minutes since start, planned, text, badge]
    ["before planned", 42, 90, "0:42 of 1:30", undefined],
    ["one minute before planned", 89, 90, "1:29 of 1:30", undefined],
    ["at planned", 90, 90, "1:30 of 1:30", "At planned time"],
    ["past planned", 102, 90, "1:42 of 1:30", "Over by 0:12"],
    ["no planned time", 42, undefined, "0:42", undefined],
    ["no planned time, long", 125, undefined, "2:05", undefined],
    ["not started yet", -5, 90, "0:00 of 1:30", undefined],
    ["planned of 0 is no plan", 3, 0, "0:03", undefined],
    ["planned under 0 is no plan", 3, -5, "0:03", undefined],
    ["planned that isn't a number is no plan", 3, NaN, "0:03", undefined],
  ])("%s", (_, minutes, planned, text, badge) => {
    const state = timerState(START, START + minutes * MINUTE, planned);
    expect(state?.text).toBe(text);
    expect(state?.badge).toBe(badge);
  });

  test("a start that isn't a time gives nothing", () => {
    expect(timerState(NaN, START, 90)).toBeUndefined();
    expect(timerState(NaN, START)).toBeUndefined();
  });

  test("counts whole minutes since the start: 59 s is 0:00, 60 s is 0:01", () => {
    expect(timerState(START, START + 59_000)?.text).toBe("0:00");
    expect(timerState(START, START + 60_000)?.text).toBe("0:01");
    // Started mid-minute, the count still waits a full minute.
    const mid = START + 59_900;
    expect(timerState(mid, mid + 100)?.text).toBe("0:00");
    expect(timerState(mid, mid + 59_999)?.text).toBe("0:00");
    expect(timerState(mid, mid + 60_000)?.text).toBe("0:01");
  });

  test("a start mid-minute doesn't reach the planned time early", () => {
    const mid = START + 30_000;
    const end = mid + 90 * MINUTE;
    expect(timerState(mid, end - 1, 90)?.badge).toBeUndefined();
    expect(timerState(mid, end, 90)?.badge).toBe("At planned time");
  });

  test("fills the bar up to planned and no further, and has none with no plan", () => {
    const bar = (minutes: number, planned?: number) =>
      timerState(START, START + minutes * MINUTE, planned)?.bar;
    expect(bar(42, 90)).toEqual({ value: 42, max: 90 });
    expect(bar(120, 90)).toEqual({ value: 90, max: 90 });
    expect(bar(42)).toBeUndefined();
    expect(bar(42, 0)).toBeUndefined();
  });
});
