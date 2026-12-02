---
title: Time
description: A time, date, range or relative time as a <time datetime>, in the member's own zone with Zulu beside it on request.
---

## Checklist

- [ ] Use `Time` for every time a page shows: no `toLocaleString`, date
      library format strings or hand-written `Z`.
- [ ] Pass the instant as it is stored, in UTC: a `Date`, an ISO string
      or milliseconds. Don't convert it to a zone first.
- [ ] Add `zone="both"` where members match times to what controllers say:
      events, sessions, bookings. Use `zone="zulu"` only where Zulu alone
      is the rule, such as a training report's times.
- [ ] Add `show="datetime"` when the day isn't clear from the page, and
      pass `end` for a range rather than writing two `Time`s with a dash.
- [ ] Use `show="daily"` for a time of day that repeats, with no date:
      "the net runs 2300Z–0300Z". It is Zulu always; pass four digits.
- [ ] Use `show="date"` where only the day matters. For a day that isn't
      an instant (a card's due date, the day a request was made, a
      session's day in a record), pass it as stored, `"2026-09-28"`: it
      shows that day in every zone. Don't turn a day into an instant,
      which can show the day before. For an instant where the time
      doesn't matter (when a teacher left), pass the instant: it shows
      the member's day.
- [ ] Write any label yourself: "Online" before a relative time, "ago"
      after one, "Starts" before an event. `Time` shows only the time.
- [ ] Don't colour it or set its font: it takes the text around it.
      `class` is for layout only.

## Use

```svelte
<script>
  import { Time } from "@indy-center/centerline-svelte";
</script>

<!-- 7:00 PM EDT -->
<Time value={event.start} />

<!-- Today, 7:00 PM–10:00 PM EDT · 2300Z–0200Z -->
<Time value={event.start} end={event.end} show="datetime" zone="both" />

<!-- 2300Z–0300Z, every day -->
<Time value="2300" end="0300" show="daily" />

<!-- Online 1 h 23 m -->
<p>Online <Time value={controller.loginTime} show="relative" /></p>
```

## Props

| Prop    | Type                                                      | Notes                                                                                                                                                                                                                       |
| ------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value` | `Date \| string \| number`                                | Required. The instant: a `Date`, an ISO string or milliseconds since the epoch. If it isn't a date, `Time` shows nothing. With `show="daily"`, a Zulu time of day: `"2300"`. With `show="date"`, also a `"2026-09-28"` day. |
| `end`   | `Date \| string \| number`                                | A range's end. If it isn't a date, only the start shows. With `show="daily"`, `"0300"`.                                                                                                                                     |
| `zone`  | `"local" \| "zulu" \| "both"`                             | `"local"` by default. `"both"` is local, then Zulu: `7:00 PM EDT · 2300Z`.                                                                                                                                                  |
| `show`  | `"time" \| "datetime" \| "relative" \| "daily" \| "date"` | `"time"` by default. `"datetime"` puts the day first; `"relative"` gives "in 2 h" or "1 h 23 m", and ignores `end` and `zone`; `"daily"` is a Zulu time of day, and `"date"` the day alone; both ignore `zone`.             |
| `class` | `string`                                                  | Layout only.                                                                                                                                                                                                                |
| others  | global attributes                                         | `id`, `aria-*` and the rest, passed to the root: the `<time>`, or a range's `<span>`. `Time` sets `datetime` itself.                                                                                                        |

## What it shows

Times, with the clock pinned at 5:00 PM EDT on Tuesday 20 October 2026:

| Props                                   | Shows                                       |
| --------------------------------------- | ------------------------------------------- |
| default                                 | `7:00 PM EDT`                               |
| `zone="both"`                           | `7:00 PM EDT · 2300Z`                       |
| `zone="zulu"`                           | `2300Z`                                     |
| `show="datetime"`, today                | `Today, 7:00 PM EDT`                        |
| `show="datetime"`, tomorrow             | `Tomorrow, 7:00 PM EDT`                     |
| `show="datetime"`, within the week      | `Thursday, 7:00 PM EDT`                     |
| `show="datetime"`, a week out or past   | `Tue 27 Oct, 7:00 PM EDT`                   |
| `show="datetime"`, another year         | `Thu 4 Mar 2027, 6:00 PM EST`               |
| `end`, `show="datetime"`, `zone="both"` | `Today, 7:00 PM–10:00 PM EDT · 2300Z–0200Z` |
| `end` on the next day                   | `Today, 7:00 PM–Tomorrow, 1:00 AM EDT`      |
| `show="relative"`, to come              | `in 2 h`                                    |
| `show="relative"`, gone by              | `1 h 23 m`                                  |
| `show="relative"`, this minute          | `0 m`                                       |
| `show="daily"`, `value="2300"`          | `2300Z`                                     |
| `show="daily"`, `end="0300"`            | `2300Z–0300Z`                               |
| `show="date"`, `value="2026-09-28"`     | `Mon 28 Sep`                                |
| `show="date"`, another year             | `Thu 4 Mar 2027`                            |
| `show="date"`, `end="2026-10-02"`       | `Mon 28 Sep–Fri 2 Oct`                      |
| `show="date"`, the instant 0312Z 21 Oct | `Tue 20 Oct`                                |

- `show="date"` takes `value` and `end` as `YYYY-MM-DD` days or as
  instants; `zone` is ignored. A day is the same in every zone, so it
  never moves to the day before or after; its `<time>` carries
  `datetime="2026-09-28"`. An instant shows the day it falls on for the
  member (Zulu's for a member who chose Zulu); its `<time>` carries the
  instant. Either is written as `show="datetime"` writes a date, the
  weekday before the day and month, with the year when it isn't this
  year. A string shaped as a day that isn't one (`2026-02-30`) is never
  read as an instant. A bad `value` shows nothing and a bad `end` is
  left off.

- `show="daily"` takes `value` and `end` as four digits, `0000` to `2359`,
  not dates; `zone` is ignored. It draws Zulu in every zone, on the server
  and in the browser, and each `<time>` carries `datetime="23:00"`. An
  `end` before the `value` is after midnight, and reads the same. A bad
  `value` shows nothing and a bad `end` is left off, as for dates.
- Zulu is always four digits and a `Z`. Local is the 12-hour clock with
  the zone's abbreviation; a zone without one shows its offset (`GMT+1`).
- The day is the member's day, not Zulu's: 0200Z on the 21st is "Today"
  at 10:00 PM EDT on the 20th.
- A relative time counts on each minute, and a day moves on at the
  member's midnight ("Tomorrow" becomes "Today"). Every `Time` on a page
  shares one timer. A relative time uses the short units of
  `formatDuration`.
- Across a change of clocks, each end of a range names its own zone:
  `7:00 PM EDT–2:00 AM EST`. A Zulu range takes its days from Zulu.
- `zone="zulu"` says "Today", "Tomorrow" or a weekday only where Zulu's
  date is the member's own for that instant; otherwise it writes the
  date out. 0313Z on 2 Dec, at 10:13 PM EST on 1 Dec, is `Wed 2 Dec,
0313Z`, not a second "Today" beside the member's. A member who chose
  Zulu has Zulu's days throughout.

## Server and browser

With nothing saved, the server can't know the member's zone, so it draws
Zulu, whatever zone the server runs in: `zone="both"` is `2300Z` alone
until then. With `show="datetime"` it writes the date out (`Tue 20 Oct,
2300Z`) rather than "Today" or "Tomorrow", which in Zulu can be another
day for the member. Once the page loads, the browser redraws in its own
zone. A Worker in UTC never shows a wrong "local" time or day; a member
sees Zulu for a moment before local. `zone="zulu"` keeps "Today" and
"Tomorrow" on the server, as Zulu's day is the one asked for.

When the root layout hands on the member's saved time zone
(`setTimeZone`, see the time zone's page), the server draws local from
the start:

- A zone they picked is drawn in that zone, on the server and in the
  browser, wherever the device is.
- "Use my device's time zone" is drawn in the zone the device was last
  in, then the device's zone once the page loads.
- Zulu draws every time in Zulu alone: `zone="both"` shows `2300Z`, and
  "Today" and "Tomorrow" are Zulu's.

Put a `TimeZoneLine` above a list of times, so the member sees the zone
and can switch to Zulu and back.

## Looks

No colours or fonts of its own: it takes the colour and font of the text
around it in every scheme.

## Accessibility

- A single time renders `<time datetime>`, with the instant in UTC
  (`2026-10-20T23:00:00.000Z`). A range is a `<span>` holding a
  `<time datetime>` for each end, in each zone shown.
- A relative time's `datetime` is the instant it counts from or to.
- Screen readers read Zulu as digits and "Z". Write "Zulu" in a nearby
  label where that matters.
