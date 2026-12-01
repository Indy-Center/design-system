// A tab's look, shared by Tabs (links) and ContentTabs (buttons) so the two
// can't drift apart.

/** The row the tabs sit in, which scrolls sideways. */
export const tabRowClasses = "flex overflow-x-auto border-b border-border";

/** One tab: the chosen one has a bar under it and bolder text. */
export const tabClasses = (chosen: boolean) => [
  "inline-flex min-h-11 min-w-11 items-center justify-center border-b-2 px-3 text-sm whitespace-nowrap",
  chosen
    ? "border-link font-semibold text-foreground"
    : "border-transparent text-muted-foreground hover:text-foreground",
  // Inset, so the scrolling row doesn't clip it.
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
];
