---
title: Position
description: A controller position from its callsign alone, labelled by radio name, short name and sector, with its frequency.
---

## Checklist

- [ ] Use `Position` wherever a page names a controller position: a
      roster, an event's positions, a training session, a list of who's
      online. Don't write the radio name or frequency yourself: 29 of
      ZID's positions are "Indy Center", and the sector is what tells them
      apart.
- [ ] Give it the `callsign` and nothing else, as many times as the page
      needs; it looks itself up from the page's positions (see the
      positions lookup). A relief login (`IND_831_CTR`) shows as the
      position it covers, with no note: it may not be a relief.
- [ ] Use one of the three presets:
  - Controllers (the default): `show` left out, or
    `["shortName", "radioName", "name", "frequency"]`.
  - Pilots: `show={["airport", "radioName", "frequency"]}` with
    `airportAt="right"` and the position's `airport`.
  - A picker (a position to choose, in a `Combobox` or a list):
    `show={["shortName", "callsign"]}`, the short name controllers say
    on the left and the callsign VATUSA files on the right, in mono.
- [ ] Pass `airport`, an `AirportInfo` (`{ code, name }`), for a cab
      position (its own field) and an approach (its primary airport); a
      center has none. vNAS doesn't say which, so the app does.
- [ ] Pass `radioName` or `frequency` only to override vNAS, such as a
      frequency changed for an event, or a position another ARTCC owns.
- [ ] Don't change its colours or weights. `class` is for layout.

## Use

```svelte
<script>
  import { Position } from "@indy-center/centerline-svelte";
</script>

<!-- Indy Center              128.22
     IND_83_CTR · Falmouth 83 -->
<Position callsign="IND_83_CTR" />

<!-- Lexington Tower · KLEX   119.10 -->
<Position
  callsign="LEX_TWR"
  show={["airport", "radioName", "frequency"]}
  airportAt="right"
  airport={{ code: "KLEX", name: "Blue Grass" }}
/>

<!-- FLM 83                   IND_83_CTR -->
<Position callsign="IND_83_CTR" show={["shortName", "callsign"]} />

<!-- Indy Center · IND_83_CTR · Falmouth 83 · 128.22 -->
<Position callsign="IND_83_CTR" layout="inline" />
```

## Props

| Prop         | Type                           | Notes                                                                                                                                                  |
| ------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `callsign`   | `string`                       | Required. The callsign logged in, a relief login included.                                                                                             |
| `positionId` | `string`                       | The vNAS position id from the vNAS feed, when online: matched instead of the callsign.                                                                 |
| `show`       | `PositionField[]`              | Any of `"shortName"`, `"airport"`, `"radioName"`, `"name"` (the sector), `"frequency"` and `"callsign"`, in any order. Controllers' preset by default. |
| `layout`     | `"stacked" \| "inline"`        | `"stacked"` by default: two lines. `"inline"`: one line, parts between `·`, the frequency last.                                                        |
| `airportAt`  | `"right" \| "left" \| "under"` | Where `airport` goes when `show` has it. `"right"` by default.                                                                                         |
| `airport`    | `AirportInfo`                  | `{ code: "KLEX", name: "Blue Grass" }`; `name` is optional and shows only with `airportAt="under"`.                                                    |
| `radioName`  | `string`                       | Wins over vNAS's radio name.                                                                                                                           |
| `frequency`  | `number \| string`             | Wins over vNAS's frequency: hertz, or megahertz as written. Ignored if it isn't a number.                                                              |
| `decimals`   | `2 \| 3`                       | The frequency's decimals; see `Frequency`.                                                                                                             |
| `class`      | `string`                       | Layout only, on its root.                                                                                                                              |
| others       | global attributes              | `id`, `aria-*` and the rest, on its root `<span>`.                                                                                                     |

## What it shows

- **The short name** is the one the CMS serves, as controllers say it
  (`FLM 83`, for the relief login `IND_831_CTR` too). Where the CMS has
  none (`ZID_TMU`), the position's callsign stands in, in mono.
- **Stacked:** the radio name leads, the frequency on its right. Beneath,
  the short name then the sector: `FLM 83 · Falmouth 83`. Without the
  radio name, the sector leads and the short name goes beneath.
- **`"callsign"`:** the position's own callsign (`IND_83_CTR`, for the
  relief login `IND_831_CTR` too), on the right of the first line
  before any frequency; inline, after the other parts, before the
  frequency. Where it already stands in for a missing short name, it
  shows once.
- **`airportAt`:** `"right"` puts ` · KLEX` after the radio name, on its
  line and baseline. `"left"` puts it in a narrow column before the rest,
  kept empty for a position without one so a list lines up. `"under"`
  puts the code and the airport's `name` on the second line.
- **An unknown callsign** shows alone, in mono, whatever `show` asks for,
  unless `radioName` or `frequency` is passed: then those show with it.
- With no positions set by the layout, every callsign is unknown. So is
  the callsign of a retired position, one vNAS no longer lists; a
  `positionId` still finds it.

## Looks

- The leading part: `font-semibold`, `foreground`.
- The frequency: `foreground`, mono (see `Frequency`).
- The second line and the parts after the first in `"inline"`: `text-sm`,
  `muted-foreground`.
- A callsign standing in for the short name, and airport codes:
  `font-mono`. A short name is in the text face. The code at `"right"`:
  `text-sm`, `muted-foreground`; in the `"left"` column: `text-sm`,
  `foreground-soft`.
- The callsign `show` asks for: `text-sm`, `muted-foreground`, mono.
- Stacked, it is a block (`flex`) as wide as its container, so the
  frequency sits at the right edge; inline, it flows in a sentence.

## Accessibility

- A `<span>` of text: no role, nothing to focus.
- The `·` separators are `aria-hidden`. A screen reader reads
  "Indy Center, one two eight point two two, IND_83_CTR, Falmouth 83":
  the frequency in its spoken form (see `Frequency`).
