import { formatDuration } from "../aviation/duration.js";

/** Which zones `Time` shows: local, Zulu, or local then Zulu. */
export type TimeZoneShown = "local" | "zulu" | "both";

/** What `Time` shows: the time, the day and time, or how far off it is. */
export type TimeShown = "time" | "datetime" | "relative";

/** A run of `Time`'s text; `at` is the instant it shows, if any. */
export type Piece = {
  text: string;
  at?: Date;
  /** A `datetime` that isn't an instant: a daily time's `23:00`. Wins over `at`. */
  datetime?: string;
};

/** `"2300"` as four digits, or undefined when it isn't a time of day. */
const timeOfDay = /^([01]\d|2[0-3])([0-5]\d)$/;

/**
 * A daily Zulu time of day: `2300Z`, or a range `2300Z–0300Z` (an end
 * before the start is after midnight, and reads the same). Each value is
 * four digits. An invalid `value` gives no pieces, and an invalid `end` is
 * left off.
 */
export function dailyText(value: string, end?: string): Piece[] {
  const one = (v: string | undefined): Piece | undefined => {
    const m = v === undefined ? null : timeOfDay.exec(v);
    return m ? { text: `${v}Z`, datetime: `${m[1]}:${m[2]}` } : undefined;
  };
  const start = one(value);
  if (!start) return [];
  const finish = one(end);
  return finish ? [start, { text: "–" }, finish] : [start];
}

/** `"2026-09-28"`, a calendar date with no time or zone. */
const calendarDate = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A day alone: `Mon 28 Sep`, with the year when it isn't this year in
 * `memberZone` (UTC while unknown). Given a plain `YYYY-MM-DD` day (a
 * card's due date), that day, the same in every zone. Given an instant (a
 * `Date`, an ISO string or milliseconds: when a teacher left), the day it
 * falls on for the member, in `memberZone` (UTC while unknown, or for a
 * member who chose Zulu). A range is `Mon 28 Sep–Fri 2 Oct`. An invalid
 * `value` gives no pieces, and an invalid `end` is left off.
 */
export function dateText(
  value: Date | string | number,
  end: Date | string | number | undefined,
  now: Date,
  memberZone?: string,
): Piece[] {
  const zone = memberZone ?? "UTC";
  const thisYear = partsOf(now, zone, { year: "numeric" }).year;
  const write = (at: Date, timeZone: string) => {
    const { weekday, day, month, year } = partsOf(at, timeZone, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${weekday} ${day} ${month}${year === thisYear ? "" : ` ${year}`}`;
  };
  const one = (v: Date | string | number | undefined): Piece | undefined => {
    if (v === undefined) return undefined;
    // Shaped as a day: a day or nothing, never an instant (2026-02-30
    // would roll into March).
    if (typeof v === "string" && calendarDate.test(v)) {
      if (!isCalendarDate(v)) return undefined;
      return { text: write(new Date(`${v}T00:00:00Z`), "UTC"), datetime: v };
    }
    const at = new Date(v);
    return isValid(at) ? { text: write(at, zone), at } : undefined;
  };
  const start = one(value);
  if (!start) return [];
  const finish = one(end);
  return finish ? [start, { text: "–" }, finish] : [start];
}

/** Whether `value` is a real calendar date written `YYYY-MM-DD`. */
export function isCalendarDate(value: unknown): boolean {
  if (typeof value !== "string") return false;
  const m = calendarDate.exec(value);
  if (!m) return false;
  const at = new Date(`${value}T00:00:00Z`);
  // 2026-02-30 rolls into March: not a date.
  return (
    isValid(at) &&
    at.getUTCFullYear() === Number(m[1]) &&
    at.getUTCMonth() + 1 === Number(m[2]) &&
    at.getUTCDate() === Number(m[3])
  );
}

/** Whether `value` is a daily time: four digits, `0000` to `2359`. */
export function isTimeOfDay(value: unknown): boolean {
  return typeof value === "string" && timeOfDay.test(value);
}

/**
 * `Time`'s text, in pieces: `Today, 7:00 PM–10:00 PM EDT · 2300Z–0200Z`.
 * `memberZone` is the member's IANA zone, or undefined where it isn't known
 * (on the server), which draws Zulu. `now` is called only when the text
 * depends on it, so a caller tracking it follows only those that do. An
 * invalid `start` gives no pieces, and an invalid `end` is left off.
 */
export function timeText(options: {
  start: Date;
  end?: Date;
  show: TimeShown;
  zone: TimeZoneShown;
  memberZone?: string;
  now: () => Date;
}): Piece[] {
  const { start, show, zone, memberZone } = options;
  if (!isValid(start)) return [];
  const end = options.end && isValid(options.end) ? options.end : undefined;
  if (show === "relative") {
    return [{ text: relative(start, options.now()), at: start }];
  }

  // Until the member's zone is known, local is drawn in Zulu with its date
  // written out: Zulu's "Today" can be another day for the member.
  const clock =
    zone === "zulu"
      ? memberZone
        ? zuluBeside(memberZone)
        : zuluClock
      : memberZone
        ? localClock(memberZone)
        : zuluDates;
  const withZulu = zone === "both" && memberZone !== undefined;
  const now = show === "datetime" ? options.now() : undefined;
  const dayOf = (at: Date) => (now ? clock.day(at, now) : undefined);
  const withDay = (at: Date, time: string) =>
    [dayOf(at), time].filter(Boolean).join(", ");
  const timeAndZone = (at: Date) =>
    [clock.time(at), clock.zoneName(at)].filter(Boolean).join(" ");

  if (!end) {
    const text =
      withDay(start, timeAndZone(start)) +
      (withZulu ? ` · ${zuluClock.time(start)}` : "");
    return [{ text, at: start }];
  }

  // A range shares its day and its zone name between the ends, when they
  // have the same.
  const sameDay = dayOf(start) === dayOf(end);
  const sameZone = clock.zoneName(start) === clock.zoneName(end);
  const startTime = sameZone ? clock.time(start) : timeAndZone(start);
  const range: Piece[] = [
    { text: withDay(start, startTime), at: start },
    { text: "–" },
    {
      text: sameDay ? timeAndZone(end) : withDay(end, timeAndZone(end)),
      at: end,
    },
  ];
  if (!withZulu) return range;
  return [
    ...range,
    { text: " · " },
    { text: zuluClock.time(start), at: start },
    { text: "–" },
    { text: zuluClock.time(end), at: end },
  ];
}

/**
 * How far `at` is from `now`, in short units: "in 2 h" to come, and a bare
 * "1 h 23 m" gone by, which the caller labels ("online", "ago").
 */
function relative(at: Date, now: Date): string {
  const minutes = Math.round((at.getTime() - now.getTime()) / 60_000);
  const length = formatDuration(minutes, "short");
  return minutes > 0 ? `in ${length}` : length;
}

/** How one zone writes an instant. */
type Clock = {
  /** The time on its clock: `7:00 PM`, or `2300Z` in Zulu. */
  time(at: Date): string;
  /** The zone's abbreviation at `at` (`EDT`); none for Zulu, whose `Z` says it. */
  zoneName(at: Date): string | undefined;
  /** The day `at` falls on in the zone, seen from `now` (see `dayLabel`). */
  day(at: Date, now: Date): string;
};

/** Zulu: four digits and a `Z`, and the UTC day. */
const zuluClock: Clock = {
  time: (at) => {
    const h = String(at.getUTCHours()).padStart(2, "0");
    const m = String(at.getUTCMinutes()).padStart(2, "0");
    return `${h}${m}Z`;
  },
  zoneName: () => undefined,
  day: (at, now) => dayLabel(at, now, "UTC"),
};

/** Zulu standing in for an unknown local zone: dates, never "Today". */
const zuluDates: Clock = {
  ...zuluClock,
  day: (at, now) => dateLabel(at, now, "UTC"),
};

/**
 * Zulu for a member who lives in `memberZone`: "Today" and the like only
 * where Zulu's date is the member's own for that instant. Otherwise the
 * date is written out, so 10:13 PM EST on 1 Dec doesn't read "Today" in
 * both zones while Zulu's is 2 Dec.
 */
function zuluBeside(memberZone: string): Clock {
  return {
    ...zuluClock,
    day: (at, now) =>
      dayNumber(at, "UTC") === dayNumber(at, memberZone)
        ? dayLabel(at, now, "UTC")
        : dateLabel(at, now, "UTC"),
  };
}

/** Whether `at` is a real instant, not an Invalid Date. */
export function isValid(at: Date): boolean {
  return !Number.isNaN(at.getTime());
}

/** A member's zone: the 12-hour clock and the zone's abbreviation. */
function localClock(timeZone: string): Clock {
  return {
    time: (at) => {
      const { hour, minute, dayPeriod } = partsOf(at, timeZone, {
        hour: "numeric",
        minute: "2-digit",
      });
      return `${hour}:${minute} ${dayPeriod}`;
    },
    // A zone without an abbreviation in en-US gives its offset: `GMT+1`.
    zoneName: (at) =>
      partsOf(at, timeZone, { timeZoneName: "short" }).timeZoneName ?? timeZone,
    day: (at, now) => dayLabel(at, now, timeZone),
  };
}

/**
 * The day `at` falls on in `timeZone`, seen from `now`: "Today",
 * "Tomorrow", the weekday within the coming week ("Thursday"), else the
 * day before the month ("Tue 27 Oct"), with the year when it isn't this
 * year ("Thu 4 Mar 2027").
 */
function dayLabel(at: Date, now: Date, timeZone: string): string {
  const days =
    (dayNumber(at, timeZone) - dayNumber(now, timeZone)) / 86_400_000;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1 && days < 7) {
    return partsOf(at, timeZone, { weekday: "long" }).weekday ?? "";
  }
  return dateLabel(at, now, timeZone);
}

/**
 * The date `at` falls on in `timeZone`, written out: the day before the
 * month ("Tue 27 Oct"), with the year when it isn't `now`'s ("Thu 4 Mar
 * 2027").
 */
function dateLabel(at: Date, now: Date, timeZone: string): string {
  const { weekday, day, month, year } = partsOf(at, timeZone, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const thisYear = partsOf(now, timeZone, { year: "numeric" }).year;
  return `${weekday} ${day} ${month}${year === thisYear ? "" : ` ${year}`}`;
}

/**
 * The calendar date `at` falls on in `timeZone`, as that date's midnight
 * in UTC, so two dates' difference is a whole number of days.
 */
function dayNumber(at: Date, timeZone: string): number {
  const parts = partsOf(at, timeZone, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  });
  const [year, month, day] = [parts.year, parts.month, parts.day].map(Number);
  return Date.UTC(year, month - 1, day);
}

/** `at` in `timeZone`, as Intl's named parts in US English. */
function partsOf(
  at: Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions,
): Partial<Record<Intl.DateTimeFormatPartTypes, string>> {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, ...options })
    .formatToParts(at)
    .map((p) => [p.type, p.value]);
  return Object.fromEntries(parts);
}
