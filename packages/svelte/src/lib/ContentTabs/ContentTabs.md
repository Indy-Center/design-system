---
title: ContentTabs
description: Tabs that switch content within a page, one panel shown at a time.
---

## Checklist

- [ ] Use `ContentTabs` for parts of one page that are read one at a time
      and that members go back and forth between, such as an event's
      airports, routes and staffing.
- [ ] When each tab should have its own URL, to link to, reload or go back
      to, use [`Tabs`](../Tabs/Tabs.md): links between the pages of one
      section.
- [ ] Don't hide what most members need behind a second tab. For content
      to open one part at a time and read together, use
      [`Disclosure`](../Disclosure/Disclosure.md); for one long document,
      [`TableOfContents`](../TableOfContents/TableOfContents.md).
- [ ] Give it a `label` naming what the tabs switch between ("Fly-in").
- [ ] Give each tab a fixed `id` of its own, and a label of a word or two.
      Put the one most members want first: it is shown unless the page
      chooses another.
- [ ] Bind `selected` when the page sets or reads the chosen tab. Leave it
      out otherwise.
- [ ] Pass `stickyTop` when the tabs are the main thing on a page that
      scrolls (a phone's layout), with the height of what sticks above
      them. Leave it out in a pane.
- [ ] Keep a `count` or `mark` small: a number, an `Icon`. An icon there
      needs its `label`.
- [ ] Pad the content yourself: the panels have no padding.
- [ ] Don't colour it or change its sizes. `class` is for layout only, such
      as a margin.

## Use

```svelte
<script>
  import { ContentTabs } from "@indy-center/centerline-svelte";

  let { data } = $props();
  let selected = $state("airports");
  let barHeight = $state(0);

  const items = $derived([
    { id: "airports", label: "Airports", content: airports },
    {
      id: "routes",
      label: "Routes",
      content: routes,
      count: data.routes.length,
    },
  ]);
</script>

{#snippet airports()}
  <p class="p-4">Anderson and Bloomington.</p>
{/snippet}
{#snippet routes()}
  <p class="p-4">Fly the preferred routes.</p>
{/snippet}

<div class="sticky top-0" bind:offsetHeight={barHeight}>Fly-in</div>

<ContentTabs label="Fly-in" {items} bind:selected stickyTop={barHeight} />
```

## Props

| Prop        | Type               | Notes                                                                                                                                                 |
| ----------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`     | `string`           | Required. Names the tabs for screen readers.                                                                                                          |
| `items`     | `ContentTab[]`     | Required. The tabs, in order.                                                                                                                         |
| `selected`  | `string`           | The chosen tab's `id`. Bindable. The first tab's if left out.                                                                                         |
| `stickyTop` | `number \| string` | Sticks the row this far from the top of what scrolls, under a bar there: pixels, or a CSS length (`"4rem"`, `"calc(…)"`). Left out, it doesn't stick. |
| `class`     | `string`           | Added to the box around the tabs and panels. Layout only.                                                                                             |
| others      | `<div>` attributes | Passed to that box: `id` and the rest.                                                                                                                |

Each `ContentTab`:

| Field     | Type      | Notes                                                             |
| --------- | --------- | ----------------------------------------------------------------- |
| `id`      | `string`  | Required. What `selected` calls it. Unique among the tabs.        |
| `label`   | `string`  | Required. The tab's words.                                        |
| `content` | `Snippet` | Required. What it shows.                                          |
| `count`   | `number`  | A number after the label, read as part of the name.               |
| `mark`    | `Snippet` | A small mark after the label and count: an `Icon` with a `label`. |

## What it shows

- One panel at a time. The others are hidden, not removed, so a half-filled
  form or an open `Disclosure` is as the member left it.
- **Scroll places.** When the page scrolls the tabs, each tab keeps its own
  place: going back to one comes back to the same spot. A tab not seen yet
  starts under the row. While the row is still below its stop, the page
  stays where it is, unless the tab has a place further down.
- In a pane that scrolls by itself, or one that sticks, or a `Modal`,
  switching tabs doesn't scroll anything.
- If the chosen tab isn't in `items`, the first is shown. `selected` is left
  as it is, so the tab is shown again if it comes back.

## Server and browser

The server draws the chosen tab's panel, and the others hidden. The tabs
need script to switch.

## Looks

- As `Tabs`: a row over a `border` line. The chosen tab has a 2px bar under
  it in the `link` role, and semibold text in `foreground`; the others are
  in `muted-foreground`, turning `foreground` on hover. The bar and the
  weight mark it, not colour alone.
- A count is `foreground-soft` on a round `muted` fill.
- Labels don't wrap: the row scrolls sideways when it must, keeping the
  chosen tab in view, and never pushes a page wider than the screen.
- With `stickyTop` the row has the `background` role's fill, for the page,
  and sits above the content (`z-index` 20).
- A `ring` outline, drawn inside the tab or panel, when reached by keyboard.

## Accessibility

- The ARIA tabs pattern: a `tablist` named by `label`, a `<button
role="tab">` for each tab, and a `tabpanel` each, named by its tab.
- Tab reaches the chosen tab, then its panel. Left and Right move between
  tabs and choose as they go, round the ends; Home and End go to the first
  and last.
- Each tab is at least 44px tall and wide.
- A stuck row covers the top of the page. So that focus and `#` links don't
  stop under it, give the page `scroll-padding-top` of the bar's and the
  row's heights.
