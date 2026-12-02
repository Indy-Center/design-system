# Changelog

Both packages, `@indy-center/centerline-svelte` and
`@indy-center/centerline-tokens`, share one version from 0.4.0.

## 0.4.0

Apps on `^0.3.1` (svelte) and `^0.2.0` (tokens) don't take this by
themselves: move both ranges to `^0.4.0`.

### Breaking

- `Citation` takes facts: `<Citation {name} {edition} at href>`, not
  `source={{ name, edition, url, file }}`.
- `TableOfContents` takes `headings={documentHeadings(body)}`, not
  `content={body}`.
- `Chip`'s variants are colours (`indigo`, `amber`, `rose`, `slate`,
  `emerald`, `info`, `warning`), not roles (`initials`, `senior`,
  `training`, `team`, `certification`, `endorsement`, `solo`).
- `OnlineController` is gone: draw a `Position`, `Member`s and `Time`s, as
  the aviation docs show. `logoffFromInfo` and `isPosition` are gone too.
- `UserMenu` links My profile alone; Settings is gone, as the hub's
  `/settings` redirects to the profile.
- `ChoiceCard` has no margin of its own: a grid's gap is the only space.
- `Time` with `zone="zulu"` writes out a date that isn't the member's own
  for that instant, where it said "Today" or "Tomorrow" before.

### Added

- `Checklist`, `ContentTabs` and `Timer`.
- `INDY_CENTER_FOOTER`, the footer every app shares. `Footer`'s `columns`
  is optional and defaults to it: write `<Footer />` and drop the app's
  own links.
- `Time` `show="date"`: the day alone. A plain `YYYY-MM-DD` day is the
  same in every zone; an instant shows the member's day.
- `DescriptionList` `terms="fit"`: a term column as wide as its longest
  term.
- `Position` `show` takes `"callsign"`; `["shortName", "callsign"]` is the
  picker preset.
- `Steps`: `unmet`, `skipped`, `cancelled` and `note` states, spoken text,
  a link, and snippets for a detail or date.
- `Table`: `<tr data-continues>`, an entry of two rows.
- `Fieldset` `inline`.
- `Credential`'s `kind` and `Member`'s `cid` are optional.

### Changed

- `ErrorPage` on a 401 or 403 says to sign in, or that the account has no
  access, with the app's reason, rather than "try again in a moment".
- `RichText` images take every copy that isn't cropped for `srcset`.
- Docs: `Prose` says when a body runs full width; `DateTimeInput` that it
  asks in the member's zone only; `Pagination` how to keep a short page
  from moving the page; `Combobox` how to draw a position;
  `ColorSchemeSetting` and `TimeZoneSetting` that they go on the hub's
  profile; `Table` that `rowspan` in `<thead>` is fine.

### Tokens

No change since 0.2.0; the version moves to 0.4.0 with the components.
