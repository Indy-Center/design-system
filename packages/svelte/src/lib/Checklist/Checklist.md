---
title: Checklist
description: A list of things to tick off, which may nest, with room under each for the app's own content.
---

## Checklist

- [ ] Use it for things one person works through and ticks: preparing an
      event, a handover. For choices in a form, use
      [`Checkbox`](../Checkbox/Checkbox.md) in a
      [`Fieldset`](../Fieldset/Fieldset.md); for the stages of a process
      the app keeps track of, [`Steps`](../Steps/Steps.md). For a list
      nobody ticks, write a list.
- [ ] Give every item an `id` that is unique in the whole checklist, nested
      items included: its tick is kept by it.
- [ ] Bind `checked`, an object of ids to `true` or `false`, and save it
      yourself.
- [ ] Each tick stands alone: ticking an item doesn't tick the ones under
      it. Don't use it to select all of a group.
- [ ] Put notes and links for an item in `children`, a snippet given the
      item, never in its `label`. Any fields of your own on an item reach
      the snippet.
- [ ] Nest two or three levels at most: each is indented, and a phone is
      narrow.
- [ ] Set `foldChecked` on a long list, where what is done is in the way.
- [ ] Give it an `aria-label`, or point `aria-labelledby` at its heading.
- [ ] It has no box of its own: put it in a
      [`Panel`](../Panel/Panel.md) or [`Card`](../Card/Card.md).
- [ ] Don't change its colours or sizes. `class` is for layout only, such
      as a margin.

## Use

```svelte
<script>
  import { Checklist } from "@indy-center/centerline-svelte";

  let checked = $state({});
  const items = [
    {
      id: "brief",
      label: "Brief the team",
      note: "Ten minutes before the start.",
      items: [{ id: "routes", label: "Share the routes" }],
    },
    { id: "open", label: "Open the positions" },
  ];
</script>

<Checklist {items} bind:checked aria-label="Event day">
  {#snippet children(item)}
    {#if item.note}<p>{item.note}</p>{/if}
  {/snippet}
</Checklist>
```

## Props

| Prop          | Type                      | Notes                                                                        |
| ------------- | ------------------------- | ---------------------------------------------------------------------------- |
| `items`       | `ChecklistItem[]`         | Required. The top-level items, first to last.                                |
| `checked`     | `Record<string, boolean>` | Bindable. Which items are ticked, by id.                                     |
| `numbered`    | `boolean`                 | Numbers the top-level items.                                                 |
| `foldChecked` | `boolean`                 | Folds what is under a top-level item while it's ticked.                      |
| `children`    | `Snippet<[item]>`         | More under an item's label, given the item. Drawn for every item, any depth. |
| `class`       | `string`                  | Added to the list. Layout only.                                              |
| others        | list attributes           | Passed to the list, such as `aria-label`.                                    |

A `ChecklistItem`, also exported as a type. Yours may have more fields, at
every level:

| Field   | Type                      | Notes                              |
| ------- | ------------------------- | ---------------------------------- |
| `id`    | `string`                  | Required. Unique in the checklist. |
| `label` | `string`                  | Required. The item's words.        |
| `items` | `ChecklistItem[] \| null` | The items under it, to any depth.  |

## What it shows

- A checkbox for every item, at every level, labelled with its words. In a
  disabled `Fieldset` they are all disabled.
- An item whose `children` draws nothing takes no extra room.
- With `foldChecked`, ticking a top-level item folds what is under it. Its
  "Details" line opens it again without unticking; unticking opens it too.
  An item with nothing under it has no line. Ticking a nested item folds
  nothing.
- The fold follows the tick, whoever changed it, with one exception: an
  item the app ticks while focus is under it stays open.

## Server and browser

The server draws the list from `checked`, folded items included. A folded
item opens without script; ticking, and the fold that follows, need it.

## Looks

- Labels are in `foreground`, bold at the top level and medium under it;
  the app's content is in `foreground-soft`, in line with the label. Each
  level is indented under its label.
- A number is mono, in `muted-foreground`. It and the box stay level with
  the label's first line.

## Accessibility

- A `<ul role="list">`, or an `<ol>` when `numbered`, and each level under
  a label is a list, so readers say how many items there are. The role is
  repeated because Safari stops calling a list without bullets a list.
- Each tick is a native checkbox in a 44px row. Tab reaches each, then what
  is under it.
- With `foldChecked`, what is under a top-level item is in a `<details>`.
  Its line is shown only while the item is ticked: at least 44px tall, named
  "Details of" the item's label, with a `ring` outline inside its edge when
  reached by keyboard.
- Links in `children` need a 44px target of their own, unless they are in a
  sentence.
