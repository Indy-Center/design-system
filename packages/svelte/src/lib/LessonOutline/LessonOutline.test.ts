import { describe, expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import LessonOutline, { type OutlineItem } from "./LessonOutline.svelte";

const items: OutlineItem[] = [
  {
    id: "a",
    title: "Warm up",
    body: "Feed the starter.\nSmell it.",
    resources: [
      { title: "Feeding schedule", url: "https://example.com/schedule" },
      { title: "Bad link", url: "javascript:alert(1)" },
    ],
    teacherNote: "Bring a spare jar.",
    items: [
      {
        id: "a1",
        title: "Weigh the flour",
        teacherNote: "Check the scale.",
        items: [
          {
            id: "a1x",
            title: "Keep some back",
            items: [{ id: "a1x1", title: "Too deep" }],
          },
        ],
      },
    ],
  },
  { id: "b", title: "Shape the loaf" },
];

/** The fold button of the one ticked item that has one. */
const summary = () => page.elementLocator(document.querySelector("summary")!);

describe("LessonOutline", () => {
  test.each([
    ["with ticks", { ticked: {} }],
    ["without ticks", {}],
  ])(
    "a top-level number sits level with its title on an open item with a long body, %s",
    async (_, more) => {
      const screen = await renderIn("light", LessonOutline, {
        items: [
          { id: "long", title: "Long one", body: "A line.\n".repeat(30) },
          { id: "next", title: "Next one" },
        ],
        ...more,
      });
      const number = screen.getByText("1", { exact: true }).element();
      const title = screen.getByText("Long one").element();
      const center = (el: Element) => {
        const { top, height } = el.getBoundingClientRect();
        return top + height / 2;
      };
      expect(Math.abs(center(number) - center(title))).toBeLessThan(12);
    },
  );

  test("draws three levels, numbering the top one", async () => {
    const screen = await renderIn("light", LessonOutline, { items });
    for (const text of [
      "Warm up",
      "Weigh the flour",
      "Keep some back",
      "Shape the loaf",
    ])
      await expect
        .element(screen.getByText(text, { exact: true }))
        .toBeVisible();
    await expect.element(screen.getByText("Too deep")).not.toBeInTheDocument();
    await expect.element(screen.getByText("1", { exact: true })).toBeVisible();
    await expect.element(screen.getByText("2", { exact: true })).toBeVisible();
  });

  test("shows bodies with their line breaks, and resources as links", async () => {
    const screen = await renderIn("light", LessonOutline, { items });
    const body = screen.getByText("Feed the starter.", { exact: false });
    await expect.element(body).toBeVisible();
    expect(getComputedStyle(body.element()).whiteSpace).toBe("pre-line");
    const link = screen.getByRole("link", {
      name: "Feeding schedule (opens in a new tab)",
      exact: true,
    });
    await expect
      .element(link)
      .toHaveAttribute("href", "https://example.com/schedule");
    await expect.element(link).toHaveAttribute("target", "_blank");
    expect(
      link.element().getBoundingClientRect().height,
    ).toBeGreaterThanOrEqual(44);
    await expect
      .element(screen.getByRole("link", { name: /Bad link/ }))
      .not.toBeInTheDocument();
    await expect.element(screen.getByText("Bad link")).toBeVisible();
  });

  describe("teacher notes", () => {
    test("show where the app passes them", async () => {
      const screen = await renderIn("light", LessonOutline, { items });
      expect(screen.getByRole("note").elements()).toHaveLength(2);
      await expect.element(screen.getByText("Check the scale.")).toBeVisible();
    });

    test("are not drawn when none are passed", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items: [
          {
            id: "a",
            title: "Warm up",
            teacherNote: null,
            items: [{ id: "a1", title: "Weigh", teacherNote: "  " }],
          },
        ],
      });
      await expect.element(screen.getByRole("note")).not.toBeInTheDocument();
      await expect
        .element(screen.getByText("Teacher note"))
        .not.toBeInTheDocument();
    });
  });

  describe("titles only", () => {
    test("leaves out numbers, bodies, resources and notes, not nested titles", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        variant: "titles",
      });
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
      await expect
        .element(screen.getByText("Feed the starter.", { exact: false }))
        .not.toBeInTheDocument();
      await expect.element(screen.getByRole("link")).not.toBeInTheDocument();
      await expect.element(screen.getByRole("note")).not.toBeInTheDocument();
      await expect
        .element(screen.getByText("1", { exact: true }))
        .not.toBeInTheDocument();
    });
  });

  describe("ticks", () => {
    test("are absent without `ticked`", async () => {
      const screen = await renderIn("light", LessonOutline, { items });
      await expect
        .element(screen.getByRole("checkbox"))
        .not.toBeInTheDocument();
    });

    test("every item at every level has a 44px checkbox named by its title", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: {},
      });
      for (const name of [
        "Warm up",
        "Weigh the flour",
        "Keep some back",
        "Shape the loaf",
      ]) {
        const box = screen.getByRole("checkbox", { name, exact: true });
        await expect.element(box).not.toBeChecked();
        const row = box.element().closest("label")!.getBoundingClientRect();
        expect(row.height).toBeGreaterThanOrEqual(44);
      }
    });

    test("show what the app says is ticked", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: { a1: true },
      });
      await expect
        .element(screen.getByRole("checkbox", { name: "Weigh the flour" }))
        .toBeChecked();
      await expect
        .element(screen.getByRole("checkbox", { name: "Warm up" }))
        .not.toBeChecked();
    });

    test("are ticked by keyboard, and a ticked nested item folds nothing", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: {},
      });
      await userEvent.tab();
      await expect
        .element(screen.getByRole("checkbox", { name: "Warm up" }))
        .toHaveFocus();
      // Past the item's link, to the next tick.
      await userEvent.tab();
      await userEvent.tab();
      await expect
        .element(screen.getByRole("checkbox", { name: "Weigh the flour" }))
        .toHaveFocus();
      await userEvent.keyboard(" ");
      await expect
        .element(screen.getByRole("checkbox", { name: "Weigh the flour" }))
        .toBeChecked();
      await expect.element(screen.getByText("Keep some back")).toBeVisible();
    });
  });

  describe("a ticked top-level item", () => {
    test("folds, and its Details button opens it without unticking", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: {},
      });
      const box = screen.getByRole("checkbox", { name: "Warm up" });
      await box.click();
      await expect.element(box).toBeChecked();
      await expect
        .element(screen.getByText("Feed the starter.", { exact: false }))
        .not.toBeVisible();
      await expect
        .element(screen.getByText("Weigh the flour"))
        .not.toBeVisible();
      // The other item is not folded, and its title stays.
      await expect.element(screen.getByText("Shape the loaf")).toBeVisible();

      const details = summary();
      await expect.element(details).toHaveTextContent("Details of Warm up");
      expect(
        details.element().getBoundingClientRect().height,
      ).toBeGreaterThanOrEqual(44);
      await details.click();
      await expect
        .element(screen.getByText("Feed the starter.", { exact: false }))
        .toBeVisible();
      await expect.element(box).toBeChecked();
    });

    test("is folded from the start when the app passes it ticked", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: { a: true },
      });
      await expect
        .element(screen.getByText("Weigh the flour"))
        .not.toBeVisible();
    });

    test("unticking opens it, and ticking again folds it again", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: {},
      });
      const box = screen.getByRole("checkbox", { name: "Warm up" });
      await box.click();
      await summary().click();
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
      await box.click();
      await expect.element(box).not.toBeChecked();
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
      await expect.element(screen.getByRole("group")).not.toBeInTheDocument();
      await box.click();
      await expect
        .element(screen.getByText("Weigh the flour"))
        .not.toBeVisible();
    });

    test("with nothing under it has no Details button", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: { b: true },
      });
      await expect.element(screen.getByRole("group")).not.toBeInTheDocument();
    });

    test("follows a tick the app changes: unticked opens, ticked again folds", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: { a: true },
      });
      await summary().click();
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
      await screen.rerender({ items, ticked: { a: false } });
      await expect
        .element(screen.getByRole("checkbox", { name: "Warm up" }))
        .not.toBeChecked();
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
      await expect.element(screen.getByRole("group")).not.toBeInTheDocument();
      await screen.rerender({ items, ticked: { a: true } });
      await expect
        .element(screen.getByText("Weigh the flour"))
        .not.toBeVisible();
    });

    test("opens by keyboard", async () => {
      const screen = await renderIn("light", LessonOutline, {
        items,
        ticked: { a: true },
      });
      await userEvent.tab();
      await userEvent.tab();
      await expect.element(summary()).toHaveFocus();
      await userEvent.keyboard("{Enter}");
      await expect.element(screen.getByText("Weigh the flour")).toBeVisible();
    });
  });

  test("takes its roles", async () => {
    const screen = await renderIn("light", LessonOutline, { items });
    await expect
      .element(screen.getByText("Warm up"))
      .toHaveStyle({ color: role("foreground", "light") });
    await expect
      .element(screen.getByText("Feed the starter.", { exact: false }))
      .toHaveStyle({ color: role("foreground-soft", "light") });
    await expect
      .element(screen.getByText("1", { exact: true }))
      .toHaveStyle({ color: role("muted-foreground", "light") });
    await expect.element(screen.getByRole("list").first()).toHaveStyle({
      backgroundColor: role("card", "light"),
      borderTopColor: role("border", "light"),
    });
  });

  test("`class` and the rest land on the list", async () => {
    const screen = await renderIn("light", LessonOutline, {
      items,
      class: "mt-4",
      "data-extra": "yes",
    });
    const list = screen.getByRole("list").first();
    await expect.element(list).toHaveClass("mt-4");
    await expect.element(list).toHaveAttribute("data-extra", "yes");
  });
});
