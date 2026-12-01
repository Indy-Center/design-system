---
title: Steps
description: A list of the stages in a process, or its history, each marked done, current, to come, not met, skipped, cancelled or a note.
---

## Checklist

- [ ] Use it to show where someone is in a process with named stages: a
      training request, a membership application. The steps behind them
      may be that process's history, retries and cancellations included.
      For an amount done ("40%"), use `ProgressBar`. It shows progress; it
      isn't navigation, so a step isn't a link. A step may carry one
      (`link`, under its date) to somewhere that tells more about it.
- [ ] Give the steps in order, first to last, each with its `state`.
      Usually one step is `current`, the ones before it `done` and the
      rest `upcoming`, but a step can be done out of order. The other
      states: `unmet` (tried and not met), `skipped` (not needed),
      `cancelled`, and `note` (a line in the history that isn't a stage).
- [ ] For the states that need it, give `said` the words a screen reader
      says after the label ("not passed", "waived", "withdrawn"). They are
      for readers only, so `unmet` shows no word: where the icon may not
      be plain, say it in `detail` too. Left out, a reader says the
      state's own name ("unmet", "skipped", "cancelled", "note").
- [ ] Keep labels short and name what happens: "Rating exam". Put who or
      what next in `detail`, and when in `date`: text already formatted,
      or a snippet, so a [`Time`](../Time/Time.md) shows it in the
      member's zone. Keep a snippet to words and `Time`.
- [ ] If the page has no heading for it, give it an `aria-label`:
      "Your training request".
- [ ] Don't change its colours or icons: each state has its own shape,
      so it isn't told by colour alone.

## Use

```svelte
<script>
  import { Steps } from "@indy-center/centerline-svelte";
</script>

<Steps
  steps={[
    { label: "Joined the waitlist", state: "done", date: "18 October 2026" },
    {
      label: "Written test",
      state: "unmet",
      said: "not passed",
      date: "30 October 2026",
      link: { href: "/tests/12", text: "See the result" },
    },
    { label: "Training", state: "current", detail: "Teacher: Jo Bloggs" },
    { label: "Rating exam", state: "upcoming" },
  ]}
/>
```

## Props

| Prop    | Type              | Notes                                        |
| ------- | ----------------- | -------------------------------------------- |
| `steps` | `Step[]`          | Required. The steps, first to last.          |
| `class` | `string`          | Added after Steps' own classes. Layout only. |
| others  | `<ol>` attributes | Passed to the `<ol>`, such as `aria-label`.  |

A `Step`, also exported as a type:

| Field    | Type                                                                                 | Notes                                                                                                     |
| -------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| `label`  | `string`                                                                             | Required. What the step is.                                                                               |
| `state`  | `"done" \| "current" \| "upcoming" \| "unmet" \| "skipped" \| "cancelled" \| "note"` | Required.                                                                                                 |
| `said`   | `string \| null`                                                                     | What a reader says after the label, shown to no one. Left out: the state's own name; `upcoming`: nothing. |
| `detail` | `string \| Snippet \| null`                                                          | A line under the label.                                                                                   |
| `date`   | `string \| Snippet \| null`                                                          | Shown at the right, small; under the label where there is no room beside it.                              |
| `link`   | `{ href: string; text: string } \| null`                                             | A link under the date, in link colour. The step itself isn't a link.                                      |

## Looks

- Each step has an icon down the left, joined to the next by a line in
  `border`:
  - done: a ticked circle in `success`
  - current: a ringed dot in `info`
  - upcoming: an empty circle in `muted-foreground`
  - unmet: a crossed circle in `warning`
  - skipped: a circle with a skip mark in `success`
  - cancelled: a circle with a slash through it in `muted-foreground`
  - note: a small dot in `muted-foreground`
- Labels are `text-sm`: done, current, unmet, skipped and note in
  `foreground`, medium weight; upcoming and cancelled in
  `muted-foreground`. Detail and date are `text-xs` `muted-foreground`; a
  link under the date is `text-xs` in the `Link` look, with a 44px target.

## Accessibility

- An `<ol role="list">`, so readers say how many steps there are and
  where each sits in the list. The role is repeated because Safari stops
  calling a list without bullets a list.
- The current step's `<li>` has `aria-current="step"`, and its label is
  followed by "(current step)" for readers only. Not every reader says
  `aria-current` on a list item, so the words make sure it's heard; a
  reader that does may say it twice.
- A done step's label is followed by "(done)" for readers only, and the
  other states by their `said` in brackets, or their own name: "(unmet)",
  "(skipped)", "(cancelled)", "(note)". Upcoming steps say nothing extra. The
  words are never shown, so a state isn't told by colour or by a word on
  screen; each has its own shape.
- A step's link is an ordinary link after the date: Tab reaches it, and
  it's named by its text.
- The icons and the joining line are hidden from readers.
