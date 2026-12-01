import { describe, expect, test } from "vitest";
import { onScreen, readOut } from "../../../test/readOut.ts";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import { text } from "../../../test/snippets.ts";
import Steps, { type Step } from "./Steps.svelte";

const steps: Step[] = [
  { label: "Joined the waitlist", state: "done", date: "18 October 2026" },
  { label: "Training", state: "current", detail: "Teacher: Jo Bloggs" },
  { label: "Rating exam", state: "upcoming" },
];

describe("Steps", () => {
  test("is an ordered list of its steps, in order", async () => {
    const screen = await renderIn("light", Steps, { steps });
    const list = screen.getByRole("list");
    await expect.element(list).toBeVisible();
    expect(list.element().tagName).toBe("OL");
    const items = screen.getByRole("listitem").elements();
    expect(items.map((item) => item.textContent?.trim())).toEqual([
      expect.stringContaining("Joined the waitlist"),
      expect.stringContaining("Training"),
      expect.stringContaining("Rating exam"),
    ]);
  });

  test("marks the current step, and only it", async () => {
    const screen = await renderIn("light", Steps, { steps });
    const items = screen.getByRole("listitem").elements();
    expect(items.map((item) => item.getAttribute("aria-current"))).toEqual([
      null,
      "step",
      null,
    ]);
  });

  // Not every reader says aria-current on a list item, so the current step
  // is in words too, as a done step is; the eye has the icons.
  test("tells readers a step is done or current in words, off screen", async () => {
    const screen = await renderIn("light", Steps, { steps });
    const items = screen.getByRole("listitem").elements();
    expect(items.map(readOut)).toEqual([
      "Joined the waitlist (done) 18 October 2026",
      "Training (current step) Teacher: Jo Bloggs",
      "Rating exam",
    ]);
    expect(items.map(onScreen)).toEqual([
      "Joined the waitlist 18 October 2026",
      "Training Teacher: Jo Bloggs",
      "Rating exam",
    ]);
  });

  test("shows each state by its own icon, not colour alone", async () => {
    const screen = await renderIn("light", Steps, { steps });
    const icons = screen
      .getByRole("listitem")
      .elements()
      .map((item) => item.querySelector("svg"));
    for (const icon of icons) {
      expect(icon?.getAttribute("aria-hidden")).toBe("true");
    }
    const shapes = icons.map((icon) =>
      icon?.querySelector("path")?.getAttribute("d"),
    );
    expect(new Set(shapes).size).toBe(3);
  });

  // From the brand guide's Roles table: done is `success`, current `info`,
  // to come `muted-foreground`, as are details; done and current labels are
  // `foreground`; the line between steps is `border`.
  test("takes its colours from the roles", async () => {
    const muted = role("muted-foreground", "light");
    const label = role("foreground", "light");
    const screen = await renderIn("light", Steps, { steps });
    const icons = screen
      .getByRole("listitem")
      .elements()
      .map((item) => item.querySelector<SVGElement>("svg path")!);
    for (const [icon, fill] of [
      [icons[0], role("success", "light")],
      [icons[1], role("info", "light")],
      [icons[2], muted],
    ] as const) {
      await expect.element(icon).toHaveStyle({ fill });
    }
    await expect
      .element(screen.getByText(/^Joined the waitlist/))
      .toHaveStyle({ color: label });
    await expect
      .element(screen.getByText(/^Training/))
      .toHaveStyle({ color: label });
    await expect
      .element(screen.getByText("Rating exam"))
      .toHaveStyle({ color: muted });
    await expect
      .element(screen.getByText("Teacher: Jo Bloggs"))
      .toHaveStyle({ color: muted });
    const line = screen.container.querySelector<HTMLElement>(
      "li > span[aria-hidden]",
    );
    await expect
      .element(line)
      .toHaveStyle({ backgroundColor: role("border", "light") });
  });

  test("joins each step to the next with a line, not the last", async () => {
    const screen = await renderIn("light", Steps, { steps });
    const lines = screen
      .getByRole("listitem")
      .elements()
      .map((item) => item.querySelector(":scope > span[aria-hidden]"));
    expect(lines.map(Boolean)).toEqual([true, true, false]);
  });

  test("adds a caller's class and attributes to its own", async () => {
    const screen = await renderIn("light", Steps, {
      steps,
      class: "mt-4",
      "aria-label": "Your request",
    });
    const list = screen.getByRole("list", { name: "Your request" });
    await expect.element(list).toHaveStyle({ marginTop: "16px" });
  });

  // Training's timeline holds a missing date or detail as null.
  test("shows a step's detail and date, and takes null for missing ones", async () => {
    const screen = await renderIn("light", Steps, { steps });
    await expect.element(screen.getByText("Teacher: Jo Bloggs")).toBeVisible();
    await expect.element(screen.getByText("18 October 2026")).toBeVisible();

    const nulls = await renderIn("light", Steps, {
      steps: [
        { label: "Training", state: "current", detail: null, date: null },
      ],
    });
    expect(nulls.getByRole("listitem").element().textContent).toMatch(
      /^\s*Training\s*\(current step\)\s*$/,
    );
  });

  test("takes a snippet for a step's detail and date", async () => {
    const screen = await renderIn("light", Steps, {
      steps: [
        {
          label: "Training",
          state: "current",
          detail: text("With Jo"),
          date: text("in 2 days"),
        },
      ],
    });
    expect(readOut(screen.getByRole("listitem").element())).toBe(
      "Training (current step) in 2 days With Jo",
    );
  });

  const more: Step[] = [
    { label: "Ground exam", state: "unmet", said: "not passed" },
    { label: "Tower exam", state: "skipped", said: "credited" },
    { label: "Approach exam", state: "cancelled", said: "withdrawn" },
    { label: "Moved from Indy", state: "note", said: "already passed" },
  ];

  // The app's words go in `said`; each reads after the label, off screen,
  // and unmet shows no word to the eye.
  test("tells readers the words a step is given, and shows none of them", async () => {
    const screen = await renderIn("light", Steps, { steps: more });
    const items = screen.getByRole("listitem").elements();
    expect(items.map(readOut)).toEqual([
      "Ground exam (not passed)",
      "Tower exam (credited)",
      "Approach exam (withdrawn)",
      "Moved from Indy (already passed)",
    ]);
    expect(items.map(onScreen)).toEqual([
      "Ground exam",
      "Tower exam",
      "Approach exam",
      "Moved from Indy",
    ]);
  });

  test("says a new state's own name when it is given no words", async () => {
    const screen = await renderIn("light", Steps, {
      steps: more.map(({ said: _said, ...step }) => step),
    });
    expect(screen.getByRole("listitem").elements().map(readOut)).toEqual([
      "Ground exam (unmet)",
      "Tower exam (skipped)",
      "Approach exam (cancelled)",
      "Moved from Indy (note)",
    ]);
  });

  test("lets the words replace those of done and current, and leaves upcoming silent without them", async () => {
    const screen = await renderIn("light", Steps, {
      steps: [
        { label: "Joined", state: "done", said: "credited" },
        { label: "Training", state: "current", said: "in progress" },
        { label: "Exam", state: "upcoming", said: "later" },
        { label: "Cert", state: "upcoming", said: null },
      ],
    });
    expect(screen.getByRole("listitem").elements().map(readOut)).toEqual([
      "Joined (credited)",
      "Training (in progress)",
      "Exam (later)",
      "Cert",
    ]);
  });

  test("gives all seven states their own shape", async () => {
    const all: Step[] = [
      { label: "a", state: "done" },
      { label: "b", state: "current" },
      { label: "c", state: "upcoming" },
      ...more,
    ];
    const screen = await renderIn("light", Steps, { steps: all });
    const shapes = screen
      .getByRole("listitem")
      .elements()
      .map((item) => item.querySelector("svg path")?.getAttribute("d"));
    expect(new Set(shapes).size).toBe(7);
  });

  test("colours the new states from the roles", async () => {
    const screen = await renderIn("light", Steps, { steps: more });
    const paths = screen
      .getByRole("listitem")
      .elements()
      .map((item) => item.querySelector<SVGElement>("svg path")!);
    for (const [path, fill] of [
      [paths[0], role("warning", "light")],
      [paths[1], role("success", "light")],
      [paths[2], role("muted-foreground", "light")],
      [paths[3], role("muted-foreground", "light")],
    ] as const) {
      await expect.element(path).toHaveStyle({ fill });
    }
    // A cancelled step's label is muted, as an upcoming one's is.
    await expect
      .element(screen.getByText(/^Approach exam/))
      .toHaveStyle({ color: role("muted-foreground", "light") });
    await expect
      .element(screen.getByText(/^Ground exam/))
      .toHaveStyle({ color: role("foreground", "light") });
  });

  test("puts a step's link under its date, and the link goes where it says", async () => {
    const screen = await renderIn("light", Steps, {
      steps: [
        {
          label: "Ground exam",
          state: "done",
          date: "2 November 2026",
          link: { href: "/exams/12", text: "View the result" },
        },
        { label: "Tower exam", state: "upcoming" },
      ],
    });
    const link = screen.getByRole("link", { name: "View the result" });
    await expect.element(link).toHaveAttribute("href", "/exams/12");
    // A control, not a link in a sentence: a 44px target.
    const box = link.element().getBoundingClientRect();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    const date = screen.getByText("2 November 2026").element();
    expect(link.element().getBoundingClientRect().top).toBeGreaterThanOrEqual(
      date.getBoundingClientRect().bottom,
    );
    // The step isn't a link: only its own link is.
    expect(screen.getByRole("link").elements()).toHaveLength(1);
    expect(screen.getByRole("listitem").elements().map(readOut)).toEqual([
      "Ground exam (done) 2 November 2026 View the result",
      "Tower exam",
    ]);
  });

  test.each([
    ["beside the label", 600],
    ["wrapped below it", 220],
  ])("keeps every date and link at the right edge, %s", async (_, width) => {
    const screen = await renderIn("light", Steps, {
      steps: [
        {
          label: "Application received",
          state: "done",
          date: "3 March 2026",
          link: { href: "/a", text: "Read the application" },
        },
        {
          label: "Safety quiz, the second time",
          state: "done",
          date: "17 March 2026",
        },
      ],
      style: `width: ${width}px`,
    });
    const box = (text: string | RegExp) =>
      screen.getByText(text).first().element().getBoundingClientRect();
    const edge = screen.getByRole("list").element().getBoundingClientRect();
    for (const text of [
      "3 March 2026",
      "Read the application",
      "17 March 2026",
    ])
      expect(Math.abs(box(text).right - edge.right)).toBeLessThan(1);
    const wrapped =
      box("3 March 2026").top >= box(/^Application received/).bottom - 1;
    expect(wrapped).toBe(width === 220);
  });

  test("shows a link with no date, and takes a null link", async () => {
    const screen = await renderIn("light", Steps, {
      steps: [
        { label: "A", state: "done", link: { href: "/a", text: "Open A" } },
        { label: "B", state: "done", link: null },
      ],
    });
    await expect
      .element(screen.getByRole("link", { name: "Open A" }))
      .toBeVisible();
    expect(screen.getByRole("link").elements()).toHaveLength(1);
  });
});
