---
title: TaskRows
description: A list of tasks in areas that fold, each with what to know, do and read, and room beneath for the app's own controls.
---

## Checklist

- [ ] Use it for a lesson's or a course's tasks, grouped in areas. For a
      process with stages, use [`Steps`](../Steps/Steps.md); for one thing
      that opens, [`Disclosure`](../Disclosure/Disclosure.md).
- [ ] Give each area a `number` no other area in the list has: its fold is
      remembered by it.
- [ ] Give each row an `id` that is unique on the page (`task-` and its
      number, say), and link to a task with `#` and that id.
- [ ] Use `kind: "heading"` for a task with no statements of its own that
      stands over the tasks after it. It is a number and a name, and isn't
      counted. Every other row is `kind: "task"`.
- [ ] Set `optional` on the tasks that can be left out. Required needs
      nothing: it has no badge.
- [ ] Pass each line as it comes, empty or not: a line with no text isn't
      shown, so there is no `{#if}` to write.
- [ ] Pass `teacherNotes` only for readers allowed to see them: it does
      not check who is reading.
- [ ] Put the app's own controls in `children`, a snippet given the task.
      Name each control for its task ("Mark, Wire a lamp"): the same ones
      repeat in every row. Leave `children` out for read-only rows.
- [ ] Pass `count` when the number of tasks isn't what the reader needs:
      "3 of 12 graded".
- [ ] Set `level` from the page's outline: `3` inside a section with an
      `h2`.
- [ ] If the page has a bar stuck to its top, set `scroll-padding-top` on
      the page, so a task scrolled to isn't under it.
- [ ] With no areas it draws nothing in its box: show an
      [`EmptyState`](../EmptyState/EmptyState.md) instead.
- [ ] Don't change its colours or sizes. `class` is for layout only, such
      as a margin.

## Use

```svelte
<script>
  import { Field, Input, TaskRows } from "@indy-center/centerline-svelte";

  let marks = $state({});
  const areas = [
    {
      number: "1",
      name: "Reading a circuit",
      rows: [
        { kind: "heading", id: "task-1.1", number: "1.1", name: "Diagrams" },
        {
          kind: "task",
          id: "task-1.1.1",
          number: "1.1.1",
          name: "Name each part",
          knowledge: "The symbol for each part.",
          skill: "Point to each part on a diagram.",
          citations: [
            {
              source: "Workshop manual",
              text: "Chapter 2",
              url: "https://example.com/manual",
            },
          ],
          teacherNotes: "Start with the battery.",
        },
      ],
    },
  ];
</script>

<TaskRows {areas} level={3}>
  {#snippet children(task)}
    <Field label="Mark, {task.name}">
      {#snippet children(control)}
        <Input {...control} bind:value={marks[task.id]} />
      {/snippet}
    </Field>
  {/snippet}
</TaskRows>
```

To go to a task from script, bind the list and call `scrollToTask`:

```svelte
<TaskRows bind:this={list} {areas} level={3} />
<Button onclick={() => list.scrollToTask("task-1.1.1")}>
  Go to the first task
</Button>
```

## Props

| Prop       | Type                 | Notes                                                                                  |
| ---------- | -------------------- | -------------------------------------------------------------------------------------- |
| `areas`    | `TaskArea[]`         | Required. The areas, first to last.                                                    |
| `level`    | `2` – `5`            | Required. The area headings' element, `h2` to `h5`. A task's name is one level under.  |
| `children` | `Snippet<[TaskRow]>` | The app's own controls beneath a task, given the task. Without it, rows are read-only. |
| `class`    | `string`             | Added to the `<div>` round the areas. Layout only.                                     |
| others     | `<div>` attributes   | Passed to that `<div>`.                                                                |

| Method             | Notes                                                                      |
| ------------------ | -------------------------------------------------------------------------- |
| `scrollToTask(id)` | Scrolls to the task with that `id`, opening its area first if it's folded. |

The shapes below are exported as types. A `TaskArea`:

| Field    | Type                         | Notes                                                          |
| -------- | ---------------------------- | -------------------------------------------------------------- |
| `number` | `string`                     | Required. Unique in the list.                                  |
| `name`   | `string \| null`             | The area's heading. Without it, only the number is shown.      |
| `count`  | `string \| null`             | The text at the end of its line. Its number of tasks if empty. |
| `rows`   | `(TaskRow \| TaskHeading)[]` | Required. Its tasks and headings, in order.                    |

A `TaskRow`:

| Field          | Type                     | Notes                                                            |
| -------------- | ------------------------ | ---------------------------------------------------------------- |
| `kind`         | `"task"`                 | Required.                                                        |
| `id`           | `string`                 | Required. The row's `id`, unique on the page.                    |
| `number`       | `string`                 | Required. "2.1.3".                                               |
| `name`         | `string`                 | Required.                                                        |
| `optional`     | `boolean`                | Shows an "Optional" badge.                                       |
| `knowledge`    | `string \| null`         | The KNOW line.                                                   |
| `skill`        | `string \| null`         | The DO line.                                                     |
| `citations`    | `TaskCitation[] \| null` | The READ line.                                                   |
| `teacherNotes` | `string \| null`         | Plain text, in a [`TeacherNote`](../TeacherNote/TeacherNote.md). |

A `TaskHeading` has `kind: "heading"`, `id`, `number` and `name`, all
required. A `TaskCitation`:

| Field    | Type             | Notes                                            |
| -------- | ---------------- | ------------------------------------------------ |
| `text`   | `string`         | Required. The place in the source, or its title. |
| `source` | `string \| null` | The source's name, shown before `text`.          |
| `url`    | `string \| null` | Where it is read. Without it, plain text.        |

## What it shows

- Every area starts open. Clicking an area's line folds it, and it stays
  folded while the page is open: when its rows change, and when the area
  is left out of `areas` (filtered, say) and comes back. What is in the
  app's controls is kept too.
- Going to a task in a folded area opens the area: from a link to its id
  on the same page, from the address changing to it, or from
  `scrollToTask`. Calling the browser's own `scrollIntoView` on the row
  does not: it can't scroll to what is folded.
- Only areas fold. A heading's rows, and a task's lines, always show.
- A row is not indented under its heading: its number shows its depth.
- A line with no text (missing, `null`, or only spaces) isn't shown, nor
  its label. A citation with no text is left out.
- A citation's address must be relative or use `http:`, `https:`,
  `mailto:` or `tel:`; any other (`javascript:`, `data:`) leaves it plain
  text.

## Server and browser

The server draws every area open, so the page reads without scripts, and
folding is the browser's own. Remembering folds, and opening an area for a
task, need the page's script.

## Looks

- Each area is a box on `card`, edged in `border`, rounded. Its line has a
  chevron, its number in mono and its count in `muted-foreground`, and its
  name in `Heading`'s look 4. The chevron turns to point down when open
  (without the turn's animation when the device asks for less motion).
- Rows are divided by `border`, in two columns lined up down the list: the
  number and the labels (small bold capitals) in `muted-foreground`,
  right-aligned, then the text in `foreground-soft`.
- A heading's row is on `background`, its name small and bold in
  `foreground`.
- "Optional" is a small gray [`Badge`](../Badge/Badge.md).
- Where the list is narrow (a phone, a narrow column), the teacher note
  and the app's controls take both columns. Where it is wide, the boxes
  have more room inside.

## Accessibility

- Each area is a `<details>`: Tab reaches its line, Enter or Space folds
  and opens it, and screen readers announce whether it is expanded. The
  line is at least 44px tall, with a `ring` outline inside its edge when
  reached by keyboard. The chevron is hidden from screen readers.
- An area's name and each task's name are headings, at `level` and one
  under. "Optional" is part of the task's heading. A task heading's row is
  plain text, not a heading.
- The rows are an `<ol role="list">`, so readers say how many there are.
  The role is repeated because Safari stops calling a list without bullets
  a list.
- READ links are 44px targets. They open a new tab, and say so to screen
  readers.
