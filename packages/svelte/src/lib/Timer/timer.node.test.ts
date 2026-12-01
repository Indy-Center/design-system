import { describe, expect, test } from "vitest";
import { timerState } from "./timer.ts";

const MINUTE = 60_000;
// A clock on the minute, so whole minutes are easy to read.
const START = Date.UTC(2026, 9, 20, 18, 0, 0);

describe("timerState", () => {
  test.each([
    // [what, minutes since start, planned, elapsed, over, phase]
    ["before planned", 42, 90, "0:42", undefined, "before"],
    ["one minute before planned", 89, 90, "1:29", undefined, "before"],
    ["at planned", 90, 90, "1:30", 0, "at"],
    ["past planned", 102, 90, "1:42", 12, "over"],
    ["no planned time", 42, undefined, "0:42", undefined, "none"],
    ["no planned time, long", 125, undefined, "2:05", undefined, "none"],
    ["planned of 0", 3, 0, "0:03", 3, "over"],
    ["not started yet", -5, 90, "0:00", undefined, "before"],
  ] as const)("%s", (_, minutes, planned, elapsed, over, phase) => {
    const state = timerState(START, START + minutes * MINUTE, planned);
    expect(state.elapsed).toBe(elapsed);
    expect(state.over).toBe(over);
    expect(state.phase).toBe(phase);
  });

  test("counts whole clock minutes: 59 s in is still 0:00, the minute turning makes 0:01", () => {
    const early = timerState(START + 30_000, START + 89_000, 90);
    // Started 30 s past one minute, 89 s past the same minute's start: the
    // clock minute has turned once.
    expect(early.elapsed).toBe("0:01");
    expect(timerState(START + 30_000, START + 59_000, 90).elapsed).toBe("0:00");
  });

  test("fills the bar up to planned and no further", () => {
    expect(timerState(START, START + 42 * MINUTE, 90).value).toBe(42);
    expect(timerState(START, START + 120 * MINUTE, 90).value).toBe(90);
  });

  test("words the planned time, and the time over", () => {
    expect(timerState(START, START + 42 * MINUTE, 90).text).toBe(
      "0:42 of 1:30",
    );
    expect(timerState(START, START + 42 * MINUTE, undefined).text).toBe("0:42");
    expect(timerState(START, START + 102 * MINUTE, 90).badge).toBe(
      "Over by 0:12",
    );
    expect(timerState(START, START + 90 * MINUTE, 90).badge).toBe(
      "At planned time",
    );
    expect(timerState(START, START + 42 * MINUTE, 90).badge).toBeUndefined();
  });
});
