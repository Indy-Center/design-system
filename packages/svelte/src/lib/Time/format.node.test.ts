import { describe, expect, test } from "vitest";
import {
  dailyText,
  dateText,
  timeText,
  type TimeShown,
  type TimeZoneShown,
} from "./format.ts";

// 2100Z on Tuesday 20 October 2026: 5:00 PM in Indianapolis (EDT, UTC−4).
const NOW = new Date("2026-10-20T21:00:00Z");
const INDY = "America/Indiana/Indianapolis";

type Case = {
  value: string;
  end?: string;
  show?: TimeShown;
  zone?: TimeZoneShown;
  /** The member's zone; null for one not known yet (on the server). */
  member?: string | null;
  /** Now, if not `NOW`. */
  now?: string;
};

/** `timeText`'s pieces as one line, as `Time` draws them. */
function text({
  value,
  end,
  show = "time",
  zone = "local",
  member,
  now,
}: Case) {
  return timeText({
    start: new Date(value),
    end: end === undefined ? undefined : new Date(end),
    show,
    zone,
    memberZone: member === null ? undefined : (member ?? INDY),
    now: () => (now ? new Date(now) : NOW),
  })
    .map((piece) => piece.text)
    .join("");
}

const event = {
  value: "2026-10-20T23:00:00Z",
  end: "2026-10-21T02:00:00Z",
  show: "datetime",
  zone: "both",
} as const;

describe("timeText", () => {
  test.each<[string, Case, string]>([
    // Zones.
    ["local", { value: "2026-10-20T23:00:00Z" }, "7:00 PM EDT"],
    [
      "both: Zulu after local",
      { value: "2026-10-20T23:00:00Z", zone: "both" },
      "7:00 PM EDT · 2300Z",
    ],
    ["Zulu", { value: "2026-10-20T23:00:00Z", zone: "zulu" }, "2300Z"],
    [
      "a zone with no abbreviation in en-US, by its offset",
      { value: "2026-10-20T23:00:00Z", member: "Europe/London" },
      "12:00 AM GMT+1",
    ],
    // With the date.
    [
      "Today for today",
      { value: "2026-10-20T23:00:00Z", show: "datetime" },
      "Today, 7:00 PM EDT",
    ],
    [
      // 0200Z on the 21st is still the 20th in Indianapolis.
      "the day in the member's zone, not Zulu's",
      { value: "2026-10-21T02:00:00Z", show: "datetime" },
      "Today, 10:00 PM EDT",
    ],
    [
      "Tomorrow for tomorrow",
      { value: "2026-10-21T23:00:00Z", show: "datetime" },
      "Tomorrow, 7:00 PM EDT",
    ],
    [
      "the weekday within the coming week",
      { value: "2026-10-22T23:00:00Z", show: "datetime" },
      "Thursday, 7:00 PM EDT",
    ],
    [
      "the weekday at the end of the coming week",
      { value: "2026-10-26T23:00:00Z", show: "datetime" },
      "Monday, 7:00 PM EDT",
    ],
    [
      "the day before the month from a week out",
      { value: "2026-10-27T23:00:00Z", show: "datetime" },
      "Tue 27 Oct, 7:00 PM EDT",
    ],
    [
      "the day before the month for a day gone by",
      { value: "2026-10-19T23:00:00Z", show: "datetime" },
      "Mon 19 Oct, 7:00 PM EDT",
    ],
    [
      "the year when it isn't this year",
      { value: "2027-03-04T23:00:00Z", show: "datetime" },
      "Thu 4 Mar 2027, 6:00 PM EST",
    ],
    // A range.
    [
      "a range shares the day and the zone between its ends",
      event,
      "Today, 7:00 PM–10:00 PM EDT · 2300Z–0200Z",
    ],
    [
      "a range names the end's day when it ends on another",
      { ...event, end: "2026-10-21T05:00:00Z" },
      "Today, 7:00 PM–Tomorrow, 1:00 AM EDT · 2300Z–0500Z",
    ],
    [
      // Daylight saving ends at 2:00 AM on Sunday 1 November.
      "a range names each end's zone when the clocks change between them",
      { value: "2026-10-31T23:00:00Z", end: "2026-11-01T07:00:00Z" },
      "7:00 PM EDT–2:00 AM EST",
    ],
    [
      "a range in Zulu takes its days from Zulu, writing out a date that isn't the member's",
      { ...event, zone: "zulu" },
      "Today, 2300Z–Wed 21 Oct, 0200Z",
    ],
    // 10:13 PM EST on 1 Dec is 0313Z on 2 Dec: both are "today" in their
    // own zone, but not the same day.
    [
      "Zulu writes out its date when it isn't the member's, even if it is Zulu's today",
      {
        value: "2026-12-02T03:13:00Z",
        show: "datetime",
        zone: "zulu",
        member: "America/New_York",
        now: "2026-12-02T03:13:00Z",
      },
      "Wed 2 Dec, 0313Z",
    ],
    [
      "Zulu keeps Today when its date is the member's",
      {
        value: "2026-10-20T17:00:00Z",
        show: "datetime",
        zone: "zulu",
      },
      "Today, 1700Z",
    ],
    [
      "a range gone by puts the day before the month",
      {
        ...event,
        value: "2026-10-19T23:00:00Z",
        end: "2026-10-20T01:00:00Z",
        zone: "local",
      },
      "Mon 19 Oct, 7:00 PM–9:00 PM EDT",
    ],
    // Relative.
    [
      "in, before a time to come, in short units",
      { value: "2026-10-20T23:00:00Z", show: "relative" },
      "in 2 h",
    ],
    [
      "a bare length for a time gone by, for the caller to label",
      { value: "2026-10-20T19:37:00Z", show: "relative" },
      "1 h 23 m",
    ],
    [
      "0 m the minute it happens",
      { value: NOW.toISOString(), show: "relative" },
      "0 m",
    ],
    // The member's zone not known yet (on the server): Zulu, whose "Today"
    // can be another day for the member, so the date is written out.
    [
      "unknown zone: local in Zulu",
      { value: "2026-10-20T23:00:00Z", member: null },
      "2300Z",
    ],
    [
      "unknown zone: the date written out, not Today",
      { value: "2026-10-20T23:00:00Z", show: "datetime", member: null },
      "Tue 20 Oct, 2300Z",
    ],
    [
      "unknown zone: both is Zulu alone",
      { ...event, member: null },
      "Tue 20 Oct, 2300Z–Wed 21 Oct, 0200Z",
    ],
    [
      "unknown zone: Today kept when Zulu is asked for",
      {
        value: "2026-10-20T23:00:00Z",
        show: "datetime",
        zone: "zulu",
        member: null,
      },
      "Today, 2300Z",
    ],
  ])("%s", (_, options, expected) => {
    expect(text(options)).toBe(expected);
  });

  test("marks each end of a range with its instant", () => {
    const pieces = timeText({
      start: new Date(event.value),
      end: new Date(event.end),
      show: "datetime",
      zone: "both",
      memberZone: INDY,
      now: () => NOW,
    });
    expect(pieces.map((p) => [p.at?.toISOString(), p.text])).toEqual([
      ["2026-10-20T23:00:00.000Z", "Today, 7:00 PM"],
      [undefined, "–"],
      ["2026-10-21T02:00:00.000Z", "10:00 PM EDT"],
      [undefined, " · "],
      ["2026-10-20T23:00:00.000Z", "2300Z"],
      [undefined, "–"],
      ["2026-10-21T02:00:00.000Z", "0200Z"],
    ]);
  });

  test("gives no pieces for an invalid start, and leaves off an invalid end", () => {
    const options = {
      show: "time",
      zone: "local",
      memberZone: INDY,
      now: () => NOW,
    } as const;
    expect(timeText({ ...options, start: new Date("soon") })).toEqual([]);
    expect(
      timeText({
        ...options,
        start: new Date("2026-10-20T23:00:00Z"),
        end: new Date("later"),
      }).map((p) => p.text),
    ).toEqual(["7:00 PM EDT"]);
  });
});

describe("dateText", () => {
  // NOW is Tue 20 Oct 2026, 5:00 PM in Indianapolis.
  test.each<[string, string, string | undefined, string[]]>([
    ["a day this year, no year", "2026-09-28", undefined, ["Mon 28 Sep"]],
    [
      "a day another year, with it",
      "2027-03-04",
      undefined,
      ["Thu 4 Mar 2027"],
    ],
    ["a range", "2026-09-28", "2026-10-02", ["Mon 28 Sep", "–", "Fri 2 Oct"]],
    ["not a date", "2026-02-30", undefined, []],
    // 0000Z on the 28th is 8:00 PM on the 27th in Indianapolis.
    [
      "an instant: the member's day",
      "2026-09-28T00:00:00Z",
      undefined,
      ["Sun 27 Sep"],
    ],
    ["a day-shaped string that isn't a day", "2026-13-01", undefined, []],
    ["not a date at all", "soon", undefined, []],
    ["blank", "", undefined, []],
    ["a bad end, left off", "2026-09-28", "soon", ["Mon 28 Sep"]],
  ])("%s", (_name, value, end, texts) => {
    expect(dateText(value, end, NOW, INDY).map((p) => p.text)).toEqual(texts);
  });

  // A day is the same in every zone: no shift to the day before in the
  // Americas, nor the day after east of UTC.
  test.each(["America/Los_Angeles", "Pacific/Auckland", undefined])(
    "the day itself in %s",
    (zone) => {
      expect(dateText("2026-09-28", undefined, NOW, zone)[0].text).toBe(
        "Mon 28 Sep",
      );
    },
  );

  test("gives each day its datetime as the day", () => {
    expect(
      dateText("2026-09-28", "2026-10-02", NOW).map((p) => p.datetime),
    ).toEqual(["2026-09-28", undefined, "2026-10-02"]);
  });

  // When a teacher left, 0312Z on 14 Aug: the 13th in Indianapolis, the
  // 14th in Zulu (unknown zone, or a member who chose Zulu).
  test.each<[string, string | undefined, string]>([
    ["the member's zone", INDY, "Thu 13 Aug"],
    ["Zulu, unknown or chosen", undefined, "Fri 14 Aug"],
  ])("an instant's day in %s", (_name, zone, expected) => {
    const left = new Date("2026-08-14T03:12:00Z");
    expect(dateText(left, undefined, NOW, zone)[0].text).toBe(expected);
    expect(dateText(left.getTime(), undefined, NOW, zone)[0].text).toBe(
      expected,
    );
  });

  test("marks an instant's day with the instant", () => {
    expect(
      dateText("2026-08-14T03:12:00Z", undefined, NOW, INDY)[0].at,
    ).toEqual(new Date("2026-08-14T03:12:00Z"));
  });
});

describe("dailyText", () => {
  test.each<[string, string, string | undefined, string[]]>([
    ["a time", "2300", undefined, ["2300Z"]],
    ["midnight", "0000", undefined, ["0000Z"]],
    ["the last minute", "2359", undefined, ["2359Z"]],
    ["a range", "1400", "1800", ["1400Z", "–", "1800Z"]],
    ["a range across midnight", "2300", "0300", ["2300Z", "–", "0300Z"]],
    ["not a time of day", "2400", undefined, []],
    ["minutes past 59", "2360", undefined, []],
    ["too short", "230", undefined, []],
    ["with a colon", "23:00", undefined, []],
    ["blank", "", undefined, []],
    ["a bad end, left off", "2300", "later", ["2300Z"]],
  ])("%s", (_name, value, end, texts) => {
    expect(dailyText(value, end).map((p) => p.text)).toEqual(texts);
  });

  test("gives each time its datetime as hours and minutes", () => {
    expect(dailyText("2300", "0300").map((p) => p.datetime)).toEqual([
      "23:00",
      undefined,
      "03:00",
    ]);
  });
});
