---
title: Citation
description: Where a text comes from, such as the FAA's JO 7110.65 at 3-7-2, with the place linked to the source.
---

## Checklist

- [ ] Use it to say where a text comes from or where to read more: an FAA
      order, one of Indy's own SOPs. In CMS rich text it is the inline
      `citation` block, drawn by [`RichText`](../RichText/RichText.md); in
      a sentence, or in a `reference` [`Callout`](../Callout/Callout.md)
      for "for more, see …".
- [ ] Give the source's `name` and `edition`, and `href`, the page or file
      it is read at. Don't copy the source's text into the document.
- [ ] Write `at` as the source numbers its own parts: "3-7-2",
      "Chapter 4", "Appendix B". Link to the whole source, never to a
      paragraph inside an FAA order: the FAA renumbered its anchors with
      7110.65BB Change 3.
- [ ] Don't change its look. `class` is for layout only.

## Use

```svelte
<script>
  import { Citation } from "@indy-center/centerline-svelte";
</script>

<p>
  Hold departures behind a heavy for two minutes, per
  <Citation
    name="JO 7110.65"
    edition="BB"
    at="3-9-6"
    href="https://www.faa.gov/air_traffic/publications/atpubs/atc_html/"
  />.
</p>
```

## Props

| Prop      | Type                | Notes                                                        |
| --------- | ------------------- | ------------------------------------------------------------ |
| `name`    | `string`            | Required. The source's name, in the `<cite>`.                |
| `edition` | `string`            | Its edition, after the name.                                 |
| `at`      | `string`            | The place in the source. A link when there is an `href`.     |
| `href`    | `string`            | Where the source is read. Not shown without an `at` to link. |
| `class`   | `string`            | Added to the outer `<span>`. Layout only.                    |
| others    | `<span>` attributes | Passed to the `<span>`.                                      |

In CMS rich text, `RichText` fills these from the `citation` block's source,
linking to its `url`, or else to its file.

## What it shows

- `JO 7110.65 BB` in a `<cite>`, then `3-7-2` after it.
- The place links to `href`. With none, it is plain text.
- The address must be relative or use `http:`, `https:`, `mailto:` or
  `tel:`; any other (`javascript:`, `data:`) leaves the place plain text.
- With no `at`, only the source's name and edition.

## Looks

The browser's `<cite>` style (italic) for the source; the place is a
[`Link`](../Link/Link.md), so the `link` role and an underline. The size and
other colours are the text around it.

## Accessibility

- The source is a `<cite>`; the link is the place, read after it in the
  same phrase ("JO 7110.65 BB, 3-7-2, link").
- It is a `<span>`, so it fits in a sentence or a list item.
