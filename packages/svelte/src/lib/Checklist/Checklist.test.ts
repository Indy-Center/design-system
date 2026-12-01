import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import Checklist from "./Checklist.svelte";
import Page from "./Checklist.test.svelte";

const items = [
  {
    id: "a",
    label: "Brief the team",
    note: "Ten minutes before.",
    items: [
      {
        id: "a1",
        label: "Share the routes",
        items: [
          {
            id: "a1x",
            label: "Post the map",
            items: [{ id: "a1x1", label: "Check the link" }],
          },
        ],
      },
    ],
  },
  { id: "b", label: "Open the positions" },
];

const labels = [
  "Brief the team",
  "Share the routes",
  "Post the map",
  "Check the link",
  "Open the positions",
];

/** The line that opens the one folded item. */
const summary = () =>
  page.elementLocator(
    [...document.querySelectorAll("summary")].find((s) => s.checkVisibility())!,
  );
const shownSummaries = () =>
  [...document.querySelectorAll("summary")].filter((s) => s.checkVisibility());

describe("Checklist", () => {
  test("every item, at any depth, has a 44px checkbox named by its label", async () => {
    const screen = await renderIn("light", Checklist, { items });
    for (const name of labels) {
      const box = screen.getByRole("checkbox", { name, exact: true });
      await expect.element(box).not.toBeChecked();
      const row = box.element().closest("label")!.getBoundingClientRect();
      expect(row.height).toBeGreaterThanOrEqual(44);
    }
  });

  test("a flat list works too, as lists a reader can count", async () => {
    const screen = await renderIn("light", Checklist, {
      items: [
        { id: "a", label: "One" },
        { id: "b", label: "Two", items: null },
      ],
      "aria-label": "Two things",
    });
    const list = screen.getByRole("list", { name: "Two things" });
    expect(list.getByRole("listitem").elements()).toHaveLength(2);
    expect(screen.getByRole("list").elements()).toHaveLength(1);
  });

  test("shows what the app says is ticked, and gives it each tick", async () => {
    const screen = await renderIn("light", Page, {
      items,
      checked: { a1: true },
    });
    const box = (name: string) => screen.getByRole("checkbox", { name });
    await expect.element(box("Share the routes")).toBeChecked();
    await box("Open the positions").click();
    await expect
      .element(screen.getByText('{"a1":true,"b":true}'))
      .toBeVisible();
    await box("Share the routes").click();
    await expect
      .element(screen.getByText('{"a1":false,"b":true}'))
      .toBeVisible();
  });

  test("works with nothing bound", async () => {
    const screen = await renderIn("light", Checklist, { items });
    const box = screen.getByRole("checkbox", { name: "Open the positions" });
    await box.click();
    await expect.element(box).toBeChecked();
  });

  test("ticks are independent: a parent's leaves its children's alone, and the other way", async () => {
    const screen = await renderIn("light", Checklist, { items });
    const box = (name: string) => screen.getByRole("checkbox", { name });
    await box("Brief the team").click();
    await expect.element(box("Share the routes")).not.toBeChecked();
    await box("Post the map").click();
    await expect.element(box("Share the routes")).not.toBeChecked();
    await expect.element(box("Brief the team")).toBeChecked();
  });

  test("numbers the top level only, when asked, as an ordered list", async () => {
    const screen = await renderIn("light", Checklist, {
      items,
      numbered: true,
    });
    await expect.element(screen.getByText("1", { exact: true })).toBeVisible();
    await expect.element(screen.getByText("2", { exact: true })).toBeVisible();
    expect(screen.getByText("3", { exact: true }).query()).toBeNull();
    expect(screen.getByRole("list").first().element().tagName).toBe("OL");
  });

  test("has no numbers by default", async () => {
    const screen = await renderIn("light", Checklist, { items });
    expect(screen.getByText("1", { exact: true }).query()).toBeNull();
    expect(screen.getByRole("list").first().element().tagName).toBe("UL");
  });

  test("where a label wraps, its number and box stay level with its first line", async () => {
    const screen = await renderIn("light", Checklist, {
      items: [{ id: "a", label: "A long label that wraps onto more lines" }],
      numbered: true,
      style: "width: 180px",
    });
    const box = screen.getByRole("checkbox").element();
    const text = screen.getByText(/^A long label/).element();
    const number = screen.getByText("1", { exact: true }).element();
    const firstLine = text.getClientRects()[0].top + 12;
    const middle = (el: Element) => {
      const { top, height } = el.getBoundingClientRect();
      return top + height / 2;
    };
    expect(text.getBoundingClientRect().height).toBeGreaterThan(40);
    expect(Math.abs(middle(box) - firstLine)).toBeLessThan(3);
    expect(number.getBoundingClientRect().top + 10 + 12).toBeCloseTo(
      firstLine,
      -1,
    );
  });

  test("draws the app's content under each item it has some for", async () => {
    const screen = await renderIn("light", Page, { items });
    await expect.element(screen.getByText(/^Ten minutes before/)).toBeVisible();
    await expect
      .element(screen.getByRole("link", { name: "More on Brief the team" }))
      .toBeVisible();
    expect(screen.getByRole("link").elements()).toHaveLength(1);
    // Nothing else takes room: the last item is its 44px row alone.
    const row = screen.getByRole("listitem").last().element();
    expect((row as HTMLElement).offsetHeight).toBe(44);
  });

  test("doesn't fold a ticked item unless asked", async () => {
    const screen = await renderIn("light", Page, {
      items,
      checked: { a: true },
    });
    await expect.element(screen.getByText(/^Ten minutes before/)).toBeVisible();
    expect(document.querySelector("details")).toBeNull();
  });

  test("ticking a parent doesn't move focus from what is under it", async () => {
    const screen = await renderIn("light", Page, { items, checked: {} });
    const child = screen.getByRole("checkbox", { name: "Share the routes" });
    (child.element() as HTMLElement).focus();
    await screen.rerender({ items, checked: { a: true } });
    await expect
      .element(screen.getByRole("checkbox", { name: "Brief the team" }))
      .toBeChecked();
    await expect.element(child).toHaveFocus();
  });

  test("takes its roles", async () => {
    const screen = await renderIn("light", Checklist, {
      items,
      numbered: true,
    });
    await expect
      .element(screen.getByText("Brief the team"))
      .toHaveStyle({ color: role("foreground", "light") });
    await expect
      .element(screen.getByText("1", { exact: true }))
      .toHaveStyle({ color: role("muted-foreground", "light") });
    await expect
      .element(screen.getByRole("list").first())
      .toHaveStyle({ color: role("foreground-soft", "light") });
  });

  test("`class` and the rest land on the list", async () => {
    const screen = await renderIn("light", Checklist, {
      items,
      class: "mt-4",
      "data-extra": "yes",
    });
    const list = screen.getByRole("list").first();
    await expect.element(list).toHaveClass("mt-4");
    await expect.element(list).toHaveAttribute("data-extra", "yes");
  });
});

describe("Checklist that folds ticked items", () => {
  const draw = (checked: Record<string, boolean> = {}) =>
    renderIn("light", Page, { items, checked, foldChecked: true });

  test("ticking a top-level item folds it, and its Details line opens it without unticking", async () => {
    const screen = await draw();
    expect(shownSummaries()).toHaveLength(0);
    const box = screen.getByRole("checkbox", { name: "Brief the team" });
    await box.click();
    const note = screen.getByText(/^Ten minutes before/);
    await expect.element(note).not.toBeVisible();
    await expect
      .element(screen.getByText("Share the routes"))
      .not.toBeVisible();
    await expect.element(screen.getByText("Open the positions")).toBeVisible();
    await expect
      .element(summary())
      .toHaveTextContent("Details of Brief the team");
    expect(
      summary().element().getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    await summary().click();
    await expect.element(note).toBeVisible();
    await expect.element(box).toBeChecked();
  });

  test("is folded from the start when the app passes it ticked", async () => {
    const screen = await draw({ a: true });
    await expect
      .element(screen.getByText("Share the routes"))
      .not.toBeVisible();
  });

  test("unticking opens it, and ticking again folds it again, whoever does it", async () => {
    const screen = await draw({ a: true });
    const under = screen.getByText("Share the routes");
    await summary().click();
    await expect.element(under).toBeVisible();
    await screen.rerender({ items, checked: { a: false }, foldChecked: true });
    await expect.element(under).toBeVisible();
    expect(shownSummaries()).toHaveLength(0);
    await screen.rerender({ items, checked: { a: true }, foldChecked: true });
    await expect.element(under).not.toBeVisible();
  });

  test("an item the app ticks isn't folded over where the reader is", async () => {
    const screen = await draw();
    const child = screen.getByRole("checkbox", { name: "Share the routes" });
    (child.element() as HTMLElement).focus();
    await screen.rerender({ items, checked: { a: true }, foldChecked: true });
    await expect.element(summary()).toBeVisible();
    await expect.element(child).toBeVisible();
    await expect.element(child).toHaveFocus();
  });

  test("a ticked nested item folds nothing", async () => {
    const screen = await draw();
    await screen.getByRole("checkbox", { name: "Share the routes" }).click();
    await expect.element(screen.getByText("Post the map")).toBeVisible();
  });

  test("an item with nothing under it has no Details line", async () => {
    const screen = await draw({ b: true });
    await expect
      .element(screen.getByRole("checkbox", { name: "Open the positions" }))
      .toBeChecked();
    expect(shownSummaries()).toHaveLength(0);
  });

  test("opens by keyboard, the line after its box", async () => {
    const screen = await draw({ a: true });
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(summary()).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(screen.getByText("Share the routes")).toBeVisible();
  });
});
