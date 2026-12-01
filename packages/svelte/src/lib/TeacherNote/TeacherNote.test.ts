import { describe, expect, test } from "vitest";
import { translucent } from "../../../test/contrast.ts";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import TeacherNote from "./TeacherNote.svelte";

const note =
  "Let them finish the sketch first.\nAsk what they would check next.";

describe("TeacherNote", () => {
  test("is a note named by its label, read out with the text", async () => {
    const screen = await renderIn("light", TeacherNote, { note });
    const box = screen.getByRole("note", { name: "Teacher note", exact: true });
    await expect.element(box).toBeVisible();
    await expect.element(box.getByText("Teacher note")).toBeVisible();
    await expect
      .element(box.getByText(/Let them finish the sketch first/))
      .toBeVisible();
  });

  test("keeps line breaks", async () => {
    const screen = await renderIn("light", TeacherNote, { note });
    const text = screen.getByText(/Let them finish/);
    await expect.element(text).toHaveStyle({ whiteSpace: "pre-line" });
    // Two lines, so taller than one line of the same text.
    const el = text.element() as HTMLElement;
    const line = parseFloat(getComputedStyle(el).lineHeight);
    expect(el.getBoundingClientRect().height).toBeGreaterThanOrEqual(
      line * 2 - 1,
    );
  });

  test.each(["", "  \n ", null, undefined])(
    "draws nothing for %j",
    async (empty) => {
      const screen = await renderIn("light", TeacherNote, { note: empty });
      await expect.element(screen.getByRole("note")).not.toBeInTheDocument();
      await expect
        .element(screen.getByText("Teacher note"))
        .not.toBeInTheDocument();
    },
  );

  describe.each(["light", "dark"] as const)("in %s", (scheme) => {
    test("is washed in the warning role, with its text in the soft role", async () => {
      const screen = await renderIn(scheme, TeacherNote, { note });
      const box = screen.getByRole("note");
      await expect.element(box).toHaveStyle({
        backgroundColor: translucent(role("warning", scheme), 10),
        borderLeftColor: role("warning", scheme),
        borderLeftStyle: "solid",
        borderLeftWidth: "4px",
      });
      await expect
        .element(screen.getByText(/Let them finish/))
        .toHaveStyle({ color: role("foreground-soft", scheme) });
      await expect
        .element(screen.getByText("Teacher note"))
        .toHaveStyle({ color: role("muted-foreground", scheme) });
    });
  });

  test("class goes on the box after its own, and the rest on the same element", async () => {
    const screen = await renderIn("light", TeacherNote, {
      note,
      class: "my-6",
      "data-x": "1",
    });
    const box = screen.getByRole("note");
    await expect.element(box).toHaveClass("my-6");
    await expect.element(box).toHaveAttribute("data-x", "1");
  });
});
