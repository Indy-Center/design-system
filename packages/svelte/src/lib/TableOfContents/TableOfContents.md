---
title: TableOfContents
description: A list of links to a page's h2 and h3 headings.
---

## Checklist

- [ ] Use it beside a long page or document, with that page's headings in
      order, each with the `id` on its element.
- [ ] For a [`RichText`](../RichText/RichText.md) document, pass
      `documentHeadings(content)`, which gives the ids `RichText` writes.
      If `RichText` gets your own `headingId`, pass `documentHeadings` the
      same one.
- [ ] Put it before the document or beside it, outside it.
- [ ] Don't colour it or change its sizes. `class` is for layout only, such
      as a margin.
- [ ] Leave it out of a short document: with no `h2` or `h3` it draws
      nothing.

## Use

```svelte
<script>
  import {
    documentHeadings,
    RichText,
    TableOfContents,
  } from "@indy-center/centerline-svelte";

  let { data } = $props();
</script>

<TableOfContents headings={documentHeadings(data.page.body)} />
<RichText content={data.page.body} />
```

A page written by hand:

```svelte
<TableOfContents
  headings={[
    { level: 2, text: "Before you start", id: "before" },
    { level: 2, text: "On the day", id: "day" },
  ]}
/>
```

## Props

| Prop       | Type                | Notes                                      |
| ---------- | ------------------- | ------------------------------------------ |
| `headings` | `ContentsHeading[]` | Required. The page's headings, in order.   |
| `label`    | `string`            | The landmark's name. Default `"Contents"`. |
| `class`    | `string`            | Layout only.                               |
| others     | element attributes  | Passed to the `<nav>`.                     |

A `ContentsHeading`, also exported as a type, has a `level` (1–6), its
`text` and its element's `id`, all required. What `documentHeadings` gives
fits it.

## What it shows

A `<nav>` with an ordered list of the `h2` headings, each followed by a
nested list of the `h3` headings after it. Other levels are left out. An
`h3` before any `h2` stands at the top.

## Looks

- Small text (`text-sm`); each entry is a [Link](../Link/Link.md), so the
  `link` role (Sky in light, `#38BDF8` in dark), underlined, with a
  `ring` outline when reached by keyboard.
- The `h3` entries are indented under their `h2`.
- No frame or colour of its own.

## Accessibility

- A `<nav aria-label="Contents">` landmark, so it can be found among the
  page's other navigations.
- Each link is at least 44px tall.
- The links are plain `#id` links: no script, and the browser moves
  focus to the section.
