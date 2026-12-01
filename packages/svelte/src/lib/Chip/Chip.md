---
title: Chip
description: A small mono label for a short code, such as operating initials, a rating or a staff role.
---

## Checklist

- [ ] Use it for a short code read as a code: operating initials, a
      staff role. For a VATSIM rating, use `Rating`, which looks up its
      long name; for a certification, endorsement or solo, `Credential`,
      which shows its long name and a solo's expiry. For a word or two of
      plain text ("Draft", "Member perk"), use `Badge`. For a chip that
      turns a filter on and off, use `FilterChip`.
- [ ] Leave it `muted` unless the colour tells kinds of code apart, such as
      one hue for each group in a staff list. Then use each hue for one
      kind across the app, and say the kind in words somewhere too.
- [ ] When the code needs explaining ("HY" is someone's initials), say so
      in text a screen reader reaches: a visually hidden suffix, or an
      `<abbr title>` around the code.
- [ ] Don't recolour it with classes. `class` is for layout only, such as
      a margin.

## Use

```svelte
<script>
  import { Chip, Icon } from "@indy-center/centerline-svelte";
  import { mdiStar } from "@mdi/js";
</script>

<Chip>S3</Chip>
<Chip variant="indigo">HY</Chip>

<Chip variant="amber">
  {#snippet icon()}<Icon path={mdiStar} />{/snippet}
  ATM
</Chip>
```

## Props

| Prop       | Type                                                                                      | Notes                                                   |
| ---------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `variant`  | `"muted" \| "info" \| "warning" \| "indigo" \| "amber" \| "rose" \| "slate" \| "emerald"` | `"muted"` by default. All eight are in `CHIP_VARIANTS`. |
| `icon`     | `Snippet`                                                                                 | An icon before the code. Hidden from screen readers.    |
| `children` | `Snippet`                                                                                 | Required. The code.                                     |
| `class`    | `string`                                                                                  | Added after Chip's own classes. Layout only.            |
| others     | `<span>` attributes                                                                       | Passed to the `<span>`.                                 |

## Looks

Mono, 12px, semibold, with 6px corners.

| Variant   | Fill                                      | Text         |
| --------- | ----------------------------------------- | ------------ |
| `muted`   | `muted` (`#E2E8F0` light, `#334155` dark) | `foreground` |
| `info`    | `info` at 20%                             | `foreground` |
| `warning` | `warning` at 20%                          | `foreground` |
| `indigo`  | `indigo-600`                              | white        |
| `amber`   | `amber-700`                               | white        |
| `rose`    | `rose-700`                                | white        |
| `slate`   | `slate-600`                               | white        |
| `emerald` | `emerald-700`                             | white        |

The roles have no hues for the last five, so those use Tailwind's. Their
fills are solid and the same in both schemes, and white text passes 4.5:1
on each, on any surface. `info` and `warning` are
tints of roles, so they follow the scheme; their text is `foreground`,
since `info` and `warning` text fall short of 4.5:1 on their own tint in
light.

## Accessibility

- A `<span>` holding the code as text, so readers say it as written.
- Readers spell out a code letter by letter or read it as a word; add the
  long form (see the checklist) where that matters.
