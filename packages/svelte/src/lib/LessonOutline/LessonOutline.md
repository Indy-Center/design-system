---
title: LessonOutline
description: A lesson's outline, nested up to three levels, with optional ticks, resource links and teacher notes.
---

## Checklist

- [ ] Use it for the steps of one lesson or session. For tasks with
      statements to know and do, use [`TaskRows`](../TaskRows/TaskRows.md);
      for stages of a process, [`Steps`](../Steps/Steps.md).
- [ ] Give every item an `id` that is unique in the whole outline, nested
      items included: its tick and its fold are kept by it.
- [ ] Use `variant="full"` (the default) where the teacher or author reads
      it: the top level is numbered, and bodies, resources and teacher
      notes show. Use `variant="titles"` where the student reads it: only
      titles, with no numbers.
- [ ] Pass `body` and `teacherNote` as plain text. Line breaks are kept;
      there is no markup.
- [ ] Pass `teacherNote` only for readers allowed to see it: the outline
      does not check who is reading. Pass `null` otherwise, and no note is
      drawn.
- [ ] To offer ticks, bind `ticked`, an object of ids to `true` or `false`
      that the app holds and saves. Leave it out for no ticks. Ticks drive
      nothing else.
- [ ] Don't pass more than three levels: deeper items aren't drawn.
- [ ] Don't change its colours or sizes. `class` is for layout only, such
      as a margin.

## Use

```svelte
<script>
  import { LessonOutline } from "@indy-center/centerline-svelte";

  let ticked = $state({});
  const items = [
    {
      id: "starter",
      title: "Warm up with the starter",
      body: "Feed it the night before.",
      resources: [{ title: "Feeding schedule", url: "https://example.com/s" }],
      teacherNote: "Bring a spare jar.",
      items: [{ id: "flour", title: "Weigh the flour" }],
    },
  ];
</script>

<LessonOutline {items} bind:ticked />
```

## Props

| Prop      | Type                              | Notes                                                                       |
| --------- | --------------------------------- | --------------------------------------------------------------------------- |
| `items`   | `OutlineItem[]`                   | Required. The top-level items, first to last.                               |
| `variant` | `"full" \| "titles"`              | `full` by default. `titles` draws titles only: no numbers, bodies or notes. |
| `ticked`  | `Record<string, boolean> \| null` | Bindable. Which items are ticked, by id. Without it there are no ticks.     |
| `class`   | `string`                          | Added to the outline's `<ol>`. Layout only.                                 |
| others    | `<ol>` attributes                 | Passed to that `<ol>`.                                                      |

An `OutlineItem`:

| Field         | Type                        | Notes                                                            |
| ------------- | --------------------------- | ---------------------------------------------------------------- |
| `id`          | `string`                    | Required. Unique in the outline.                                 |
| `title`       | `string`                    | Required.                                                        |
| `body`        | `string \| null`            | Plain text, line breaks kept.                                    |
| `resources`   | `OutlineResource[] \| null` | Links, in order.                                                 |
| `teacherNote` | `string \| null`            | Plain text, in a [`TeacherNote`](../TeacherNote/TeacherNote.md). |
| `items`       | `OutlineItem[] \| null`     | The items under it.                                              |

An `OutlineResource` has a `title` and a `url`, both required. The address
must be relative or use `http:`, `https:`, `mailto:` or `tel:`; any other
(`javascript:`, `data:`) leaves it plain text.

## What it shows

- With ticks, every item at every level has a checkbox, labelled with its
  title.
- Ticking a top-level item folds what is under it. Its "Details" button
  opens it again without unticking; unticking opens it too. An item with
  nothing under it has no button. Ticking a deeper item folds nothing.
- The fold follows the tick, however it changed: if the app unticks an
  item through `ticked`, it opens, and ticking it again folds it again.
  An item the app leaves out of `items` for a while, still ticked, comes
  back as it was.
- `titles` leaves out bodies, resources and teacher notes as well as the
  numbers; the items under a title still show.
- A body, resource list or note with no text isn't shown.

## Server and browser

The server draws the outline from `ticked` as it stands: an item that
isn't ticked is drawn with everything under it, and a ticked top-level
item is drawn folded, with its "Details" button, so the page reads
without scripts. The "Details" button is a native `<details>`, so a
folded item opens without script. Ticking, and the fold that follows a
tick, need the page's script.

## Looks

- A box on `card`, edged in `border` and rounded, its top-level items
  divided by `border`. The number is mono, in `muted-foreground`,
  right-aligned in a column of its own.
- Titles are in `foreground`, bold at the top level; the rest is
  `foreground-soft`. Deeper levels are indented under their title.

## Accessibility

- The outline is an `<ol role="list">`, and the levels under a title are
  lists, so readers say how many items there are. The role is repeated
  because Safari stops calling a list without bullets a list.
- Each tick is a native checkbox, a 44px row labelled with the item's
  title. The "Details" button is a `<details>` summary, at least 44px tall,
  named "Details of" the item's title, with a `ring` outline inside its
  edge when reached by keyboard. The chevron is hidden from screen readers.
- Resource links are 44px targets. They open a new tab, and say so to
  screen readers.
