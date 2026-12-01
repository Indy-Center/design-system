import { createRawSnippet } from "svelte";
import { afterEach, describe, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import TaskRows, { type TaskArea, type TaskRow } from "./TaskRows.svelte";
import TaskRowsLinked from "./TaskRows.test.svelte";

const task = (
  number: string,
  name: string,
  more: Partial<TaskRow> = {},
): TaskRow => ({ kind: "task", id: `task-${number}`, number, name, ...more });

const areas: TaskArea[] = [
  {
    number: "1",
    name: "Reading a circuit",
    rows: [
      { kind: "heading", id: "task-1.1", number: "1.1", name: "Diagrams" },
      task("1.1.1", "Name each part", {
        knowledge: "The symbol for each part.",
        skill: "Point to each part on a diagram.",
        citations: [
          {
            source: "Workshop manual",
            text: "Chapter 2",
            url: "https://example.com/manual",
          },
          { source: null, text: "The wall chart" },
        ],
        teacherNotes: "Start with the battery.",
      }),
      task("1.1.2", "Trace the current", { optional: true }),
    ],
  },
  {
    number: "2",
    name: "Building a circuit",
    rows: [task("2.1", "Wire a lamp")],
  },
];

/** A control for a task, as an app draws it. */
const control = createRawSnippet<[TaskRow]>((row) => ({
  render: () => `<button type="button">Grade ${row().name}</button>`,
}));

afterEach(() => {
  history.replaceState(null, "", location.pathname + location.search);
});

/** The fold line of an area, by its name: each says it in a heading. */
const fold = (
  screen: { getByRole: (role: "heading", o: object) => { element(): Element } },
  name: string,
) =>
  screen
    .getByRole("heading", { name, exact: true })
    .element()
    .closest("summary")!;

describe("TaskRows", () => {
  describe("a task", () => {
    test("shows its number, name, KNOW, DO and READ lines and teacher note", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      const row = screen
        .getByRole("listitem")
        .filter({ hasText: "Name each part" });
      for (const text of [
        "1.1.1",
        "Know",
        "The symbol for each part.",
        "Do",
        "Point to each part on a diagram.",
        "Read",
        "The wall chart",
      ])
        await expect
          .element(row.getByText(text, { exact: true }))
          .toBeVisible();
      await expect
        .element(row.getByRole("note", { name: "Teacher note" }))
        .toHaveTextContent("Teacher note Start with the battery.");
    });

    test("its name is a heading one level under its area's", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 4 });
      await expect
        .element(
          screen.getByRole("heading", { level: 4, name: "Building a circuit" }),
        )
        .toBeVisible();
      await expect
        .element(screen.getByRole("heading", { level: 5, name: "Wire a lamp" }))
        .toBeVisible();
    });

    test("only an optional one has a badge", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      await expect
        .element(screen.getByRole("heading", { name: /Trace the current/ }))
        .toHaveTextContent("Trace the current Optional");
      expect(screen.getByText("Optional").elements()).toHaveLength(1);
      await expect
        .element(screen.getByText("Required"))
        .not.toBeInTheDocument();
    });

    test("READ links go to the source in a new tab, and say so", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      const link = screen.getByRole("link", {
        name: "Workshop manual · Chapter 2 (opens in a new tab)",
        exact: true,
      });
      await expect
        .element(link)
        .toHaveAttribute("href", "https://example.com/manual");
      await expect.element(link).toHaveAttribute("target", "_blank");
      await expect.element(link).toHaveAttribute("rel", "noopener noreferrer");
      const box = link.element().getBoundingClientRect();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    });

    // Their addresses are typed by people, so only a trusted one is a link.
    test("a READ line with an address it can't trust is plain text", async () => {
      const screen = await renderIn("light", TaskRows, {
        areas: [
          {
            number: "1",
            rows: [
              task("1.1", "Name each part", {
                citations: [{ text: "Chapter 2", url: "javascript:alert(1)" }],
              }),
            ],
          },
        ],
        level: 3,
      });
      await expect.element(screen.getByText("Chapter 2")).toBeVisible();
      await expect.element(screen.getByRole("link")).not.toBeInTheDocument();
    });

    test.each([
      ["missing", {}],
      [
        "null",
        { knowledge: null, skill: null, citations: null, teacherNotes: null },
      ],
      ["empty", { knowledge: "", skill: "", citations: [], teacherNotes: "" }],
      [
        "spaces",
        {
          knowledge: " ",
          skill: "\n",
          citations: [{ source: " ", text: " ", url: "https://example.com" }],
          teacherNotes: " \n",
        },
      ],
    ])("lines with no text (%s) aren't shown", async (_, lines) => {
      const screen = await renderIn("light", TaskRows, {
        areas: [{ number: "1", rows: [task("1.1", "Wire a lamp", lines)] }],
        level: 3,
      });
      const row = screen.getByRole("listitem");
      // The row's whole text: no label is left behind.
      await expect.element(row).toHaveTextContent("1.1 Wire a lamp");
      await expect.element(row.getByRole("note")).not.toBeInTheDocument();
      await expect.element(row.getByRole("list")).not.toBeInTheDocument();
      // Nothing empty takes room: the row is one line and its padding.
      expect(row.element().getBoundingClientRect().height).toBeLessThanOrEqual(
        24 + 32,
      );
    });

    test("holds the app's own controls, each given its task", async () => {
      const screen = await renderIn("light", TaskRows, {
        areas,
        level: 3,
        children: control,
      });
      const row = screen
        .getByRole("listitem")
        .filter({ hasText: "Trace the current" });
      await expect
        .element(row.getByRole("button", { name: "Grade Trace the current" }))
        .toBeVisible();
      // A heading has none.
      expect(
        screen
          .getByRole("button")
          .elements()
          .map((b) => b.textContent),
      ).toEqual([
        "Grade Name each part",
        "Grade Trace the current",
        "Grade Wire a lamp",
      ]);
    });

    test("is read-only without them", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      await expect.element(screen.getByRole("button")).not.toBeInTheDocument();
    });
  });

  test("a task heading is a row with its number and name", async () => {
    const screen = await renderIn("light", TaskRows, { areas, level: 3 });
    const row = screen.getByRole("listitem").filter({ hasText: "Diagrams" });
    await expect.element(row).toHaveTextContent("1.1 Diagrams");
    await expect
      .element(row)
      .toHaveStyle({ backgroundColor: role("background", "light") });
  });

  describe("an area", () => {
    test("says its number, name and how many tasks, headings not counted", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      await expect
        .element(fold(screen, "Reading a circuit"))
        .toHaveTextContent("1 Reading a circuit 2 tasks");
      await expect
        .element(fold(screen, "Building a circuit"))
        .toHaveTextContent("2 Building a circuit 1 task");
    });

    test("says the app's own count when given one", async () => {
      const screen = await renderIn("light", TaskRows, {
        areas: [{ ...areas[0], count: "1 of 2 graded" }],
        level: 3,
      });
      await expect
        .element(fold(screen, "Reading a circuit"))
        .toHaveTextContent("1 Reading a circuit 1 of 2 graded");
      await expect.element(screen.getByText("2 tasks")).not.toBeInTheDocument();
    });

    test("starts open, in the server's page too", async () => {
      const html = await commands.serverRender(
        "/src/lib/TaskRows/TaskRows.svelte",
        { areas, level: 3 },
      );
      const page = new DOMParser().parseFromString(html, "text/html");
      const states = [...page.querySelectorAll("details")].map((d) => d.open);
      expect(states).toEqual([true, true]);
    });

    test("folds and opens by keyboard, the others staying as they are", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      const lamp = screen.getByText("Wire a lamp");
      const diagrams = screen.getByText("Diagrams");
      await userEvent.tab();
      const line = fold(screen, "Reading a circuit");
      await expect.element(line).toHaveFocus();
      await expect.element(line).toHaveStyle({
        outlineStyle: "solid",
        outlineColor: role("ring", "light"),
      });
      await userEvent.keyboard("{Enter}");
      await expect.element(diagrams).not.toBeVisible();
      await expect.element(lamp).toBeVisible();
      await userEvent.keyboard(" ");
      await expect.element(diagrams).toBeVisible();
    });

    test("is folded from a line at least 44px tall", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      expect(
        fold(screen, "Reading a circuit").getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
    });

    test("stays folded when its tasks change, and when it is left out and comes back", async () => {
      const screen = await renderIn("light", TaskRows, { areas, level: 3 });
      await userEvent.click(fold(screen, "Building a circuit"));
      await expect.element(screen.getByText("Wire a lamp")).not.toBeVisible();

      const more = [
        areas[0],
        { ...areas[1], rows: [...areas[1].rows, task("2.2", "Wire a switch")] },
      ];
      await screen.rerender({ areas: more });
      await expect.element(screen.getByText("Wire a switch")).not.toBeVisible();

      await screen.rerender({ areas: [areas[0]] });
      await expect
        .element(screen.getByText("Building a circuit"))
        .not.toBeInTheDocument();
      await screen.rerender({ areas });
      await expect.element(screen.getByText("Wire a lamp")).not.toBeVisible();
      await expect.element(screen.getByText("Diagrams")).toBeVisible();
    });

    test("keeps what was typed in its controls while folded", async () => {
      const screen = await renderIn("light", TaskRows, {
        areas: [areas[1]],
        level: 3,
        children: createRawSnippet(() => ({
          render: () => `<input aria-label="Comment" />`,
        })),
      });
      await screen.getByLabelText("Comment").fill("Neat work");
      const line = fold(screen, "Building a circuit");
      await userEvent.click(line);
      await expect.element(screen.getByText("Wire a lamp")).not.toBeVisible();
      await userEvent.click(line);
      await expect
        .element(screen.getByLabelText("Comment"))
        .toHaveValue("Neat work");
    });
  });

  // TaskRows.test.svelte puts the list below a screenful of space, with a
  // link, a button that calls scrollToTask, and a link that is followed by
  // the app (a router that scrolls by itself), each to "Wire a lamp".
  describe("scrolling to a task in a folded area", () => {
    async function folded() {
      const screen = await renderIn("light", TaskRowsLinked, { areas });
      await userEvent.click(fold(screen, "Building a circuit"));
      await expect.element(screen.getByText("Wire a lamp")).not.toBeVisible();
      return screen;
    }

    test.each(["Link", "Routed link", "Call scrollToTask"])(
      "%s opens its area and shows it, each time",
      async (name) => {
        const screen = await folded();
        const go = screen.getByText(name, { exact: true });
        const lamp = screen.getByText("Wire a lamp");
        for (let time = 0; time < 2; time++) {
          await go.click();
          await expect.element(lamp).toBeVisible();
          await expect.element(lamp).toBeInViewport();
          await userEvent.click(fold(screen, "Building a circuit"));
          await expect.element(lamp).not.toBeVisible();
        }
      },
    );

    // Chromium opens a <details> round the new address's target by itself;
    // this is the event a browser that doesn't gives us.
    test("an address that changes to the task's, from script or Back, does too", async () => {
      const screen = await folded();
      history.replaceState(null, "", "#task-2.1");
      dispatchEvent(new HashChangeEvent("hashchange"));
      const lamp = screen.getByText("Wire a lamp");
      await expect.element(lamp).toBeVisible();
      await expect.element(lamp).toBeInViewport();
    });

    test("leaves the other areas as they are", async () => {
      const screen = await folded();
      await userEvent.click(fold(screen, "Reading a circuit"));
      await screen.getByText("Link", { exact: true }).click();
      await expect.element(screen.getByText("Wire a lamp")).toBeVisible();
      await expect.element(screen.getByText("Diagrams")).not.toBeVisible();
    });

    test("a link to another page's task leaves it folded", async () => {
      const screen = await folded();
      await screen.getByText("Elsewhere", { exact: true }).click();
      await expect.element(screen.getByText("Wire a lamp")).not.toBeVisible();
    });
  });

  test("takes its roles", async () => {
    const screen = await renderIn("light", TaskRows, { areas, level: 3 });
    await expect
      .element(screen.getByText("The symbol for each part."))
      .toHaveStyle({ color: role("foreground-soft", "light") });
    for (const text of ["1.1.1", "Know", "2 tasks"])
      await expect
        .element(screen.getByText(text, { exact: true }))
        .toHaveStyle({ color: role("muted-foreground", "light") });
    await expect.element(screen.getByRole("group").first()).toHaveStyle({
      backgroundColor: role("card", "light"),
      borderTopColor: role("border", "light"),
    });
  });

  test("class and the rest go on the box round the areas", async () => {
    const screen = await renderIn("light", TaskRows, {
      areas,
      level: 3,
      class: "mt-6",
      "data-testid": "box",
    });
    const box = screen.getByTestId("box");
    await expect.element(box).toHaveStyle({ marginTop: "24px" });
    await expect.element(box.getByText("Wire a lamp")).toBeVisible();
  });
});
