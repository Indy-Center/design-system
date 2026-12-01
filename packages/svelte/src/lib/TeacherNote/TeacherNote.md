---
title: TeacherNote
description: A note only teachers see, set apart from what students see and labelled "Teacher note".
---

## Checklist

- [ ] Use it for text only teachers should read, beside what students
      see: a hint for a task, how to run a lesson. Show it only to
      readers allowed to see it: TeacherNote does not check who is
      reading. For a note every reader should see, use
      [`Callout`](../Callout/Callout.md).
- [ ] Pass the note as plain text in `note`. Line breaks are kept. There
      is no markup: a link or a bold word is shown as typed.
- [ ] Pass the value as it comes, empty or not. An empty note draws
      nothing, so there is no `{#if}` to write.
- [ ] Don't change its colours or label. `class` is for layout only, such
      as a margin.

## Use

```svelte
<script>
  import { TeacherNote } from "@indy-center/centerline-svelte";
</script>

<TeacherNote
  note={"Let them finish the sketch first.\nAsk what they would check next."}
/>
```

## Props

| Prop    | Type               | Notes                                                         |
| ------- | ------------------ | ------------------------------------------------------------- |
| `note`  | `string` or `null` | The note's plain text, line breaks kept. Empty draws nothing. |
| `class` | `string`           | Added after TeacherNote's own classes. Layout only.           |
| others  | `<div>` attributes | Passed to the `<div>`.                                        |

## What it shows

- Text with no characters other than spaces and line breaks, `""`,
  `null` and `undefined` draw nothing: no label, no box.
- Every line break in `note` starts a new line. Lines are not trimmed and
  long lines wrap.

## Looks

- A box with a thick left border in the `warning` role and a wash (10%)
  of it, in both schemes.
- The label "Teacher note" in small bold capitals in `muted-foreground`;
  the text in `foreground-soft`. The label is words, so the note is never
  set apart by colour alone.

## Accessibility

- It renders a `<div role="note">` named by its visible label, so readers
  say "Teacher note". It is not a landmark, so a page of many notes does
  not fill the landmarks list, and it is not announced as it appears.
