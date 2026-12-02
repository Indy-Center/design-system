---
title: Footer
description: The page's footer, a map of links beside the logo, FAA disclaimer and copyright.
---

## Checklist

- [ ] Put one `Footer` at the bottom of every page, in the app's root
      layout, after `<main>` and outside it, so it is the page's
      `contentinfo` landmark.
- [ ] Write `<Footer />`, leaving `columns` out. The list is shared, not
      the app's: `INDY_CENTER_FOOTER`, the hub's Flying, Controlling and
      About, the same in every app so they don't drift apart. Don't pass
      the app's own links or add a column for them. A link every app
      should show goes into the shared list, in a Centerline release.
- [ ] The shared list links only pages that exist; the privacy and
      accessibility pages join About when they do.
- [ ] Don't change the disclaimer, the logo or the colours. The footer is
      dark in both schemes by itself. `class` is for layout only, such as a
      top margin.

## Use

```svelte
<script>
  import { Footer } from "@indy-center/centerline-svelte";
</script>

<main>…</main>
<Footer />
```

## Props

| Prop      | Type                  | Notes                                                                                                         |
| --------- | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `columns` | `FooterColumn[]`      | `INDY_CENTER_FOOTER` by default. `{ heading: string; links: { href: string; label: string }[] }`, in order. |
| `label`   | `string`              | Names the map's `<nav>` for screen readers. `"Footer"` by default.                                            |
| `class`   | `string`              | Added to the `<footer>`. Layout only.                                                                         |
| others    | `<footer>` attributes | Passed to the `<footer>`: `id` and the rest.                                                                  |

The types `FooterColumn` and `FooterLink` are exported beside it, and so is
`INDY_CENTER_FOOTER`, the shared list.

## Looks

- Dark in both schemes: the footer puts itself in the dark scope
  (`data-theme="dark"`), so it is the dark `background` with a `border`
  line on top, on a light page as on a dark one.
- From `md` (768px), the map takes the left two thirds and the logo with
  the disclaimer the right third. Below that they stack, the map first. The
  map is two columns on phones and three from `sm`.
- Column headings are small capitals in `muted-foreground`. Links are
  `foreground-soft`, turning `foreground` and underlined on hover.
- The logo is white (`foreground`). The disclaimer and copyright are small
  `muted-foreground` text in a quiet box with a `border` line.
- A `ring` outline on a link reached by keyboard.

## Accessibility

- It renders `<footer>`, which is the page's `contentinfo` landmark when it
  isn't inside `<main>`, `<article>`, `<aside>`, `<nav>` or `<section>`.
- The links are in a `<nav aria-label="Footer">`, each column an `<h2>`
  over a list, so readers announce the heading and how many links follow.
  If the page has another navigation named "Footer", pass another `label`.
- The logo is an image named "Indy Center".
- Each link is at least 44px tall and 44px wide.
- The copyright year is the year the page was drawn.
