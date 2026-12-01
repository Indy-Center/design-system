---
title: Timer
description: Time gone against a planned time, as a bar or words, with a badge once it runs over.
---

## Checklist

- [ ] Use it for time that is running now against a plan: a briefing, an
      event, a session. For progress through work, use
      [`ProgressBar`](../ProgressBar/ProgressBar.md); to show a clock
      time, use [`Time`](../Time/Time.md).
- [ ] Give it `started`, when it began, and `planned`, the planned length
      in minutes. Leave `planned` out when there is no plan: it then shows
      the time gone alone.
- [ ] Set `label` to what is being timed: "Briefing".
- [ ] It has no pause: it always counts from `started`. Keep the start
      time yourself if the work can be paused.
- [ ] Don't colour or resize it with classes. `class` is for layout only.

## Use

```svelte
<script>
  import { Timer } from "@indy-center/centerline-svelte";

  const started = new Date(Date.now() - 42 * 60_000);
</script>

<Timer label="Briefing" {started} planned={90} />
<Timer label="Briefing" {started} />
```

## Props

| Prop      | Type                       | Notes                                                                           |
| --------- | -------------------------- | ------------------------------------------------------------------------------- |
| `started` | `Date \| string \| number` | Required. When it began: a `Date`, an ISO string or milliseconds.               |
| `label`   | `string`                   | Required. What is timed, shown with the bar and read out with the time.         |
| `planned` | `number`                   | The planned length in minutes, over 0. Without it, only the time gone is shown. |
| `class`   | `string`                   | Added after Timer's own classes. Layout only.                                   |
| others    | `<div>` attributes         | Passed to the outer `<div>`.                                                    |

## What it shows

- Time as hours and minutes, "0:42". With a planned time, "0:42 of 1:30".
- Before the planned time: on a wide screen, a `ProgressBar` filling toward
  it; on a phone, the words alone.
- At the planned time the bar is full and a badge says "At planned time".
  Past it, the badge says how far over: "Over by 0:12". The badge shows in
  both widths, and the bar stays full.
- The badge comes after the time, or below it where there is no room, and
  is as wide for each of its words. So a timer at the left stays still as
  the badge appears and changes. One aligned to the right moves once, when
  the badge appears.
- With no planned time, or one that isn't over 0: the time gone, with no
  bar and no badge.
- A `started` that isn't a date shows nothing, with a warning in dev.
- It counts whole minutes since `started`, never ahead of them, and
  redraws as each clock minute turns, so what it shows can be up to a
  minute behind. It started in the past? It counts from then.
- On the server it draws the time at that moment, and the browser takes
  over once the page loads.

## Looks

- The words in `foreground-soft`, in the mono font. The bar is a
  `ProgressBar`, in `info`.
- The badge is `Badge`'s yellow, small. It is the amber of the timer: the
  badge's words, not its colour alone, say it is at or past the plan.

## Accessibility

- The bar is a native `<progress>` named by the label, saying its value as
  "0:42 of 1:30". On a phone, the words carry the label for readers.
- It isn't read out each minute. A screen reader is told once, "Planned
  time reached", by a polite status region that stays empty until then and
  never changes again.
