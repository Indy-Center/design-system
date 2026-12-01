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

  test("counts whole minutes since the start: 59 s is 0:00, 60 s is 0:01", () => {
    expect(timerState(START, START + 59_000, 90).elapsed).toBe("0:00");
    expect(timerState(START, START + 60_000, 90).elapsed).toBe("0:01");
    // Started mid-minute, the count still waits a full minute.
    const mid = START + 59_900;
    expect(timerState(mid, mid + 100, 90).elapsed).toBe("0:00");
    expect(timerState(mid, mid + 59_999, 90).elapsed).toBe("0:00");
    expect(timerState(mid, mid + 60_000, 90).elapsed).toBe("0:01");
  });

  test("a start mid-minute doesn't reach the planned time early", () => {
    const mid = START + 30_000;
    const justShort = timerState(mid, mid + 90 * MINUTE - 1, 90);
    expect(justShort.phase).toBe("before");
    expect(justShort.badge).toBeUndefined();
    expect(timerState(mid, mid + 90 * MINUTE, 90).phase).toBe("at");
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
