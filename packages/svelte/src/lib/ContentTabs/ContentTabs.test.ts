import { describe, expect, test } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { expectAt } from "../../../test/edges.ts";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import ContentTabs from "./ContentTabs.test.svelte";

type Screen = Awaited<ReturnType<typeof renderIn<typeof ContentTabs>>>;

/** The tab whose label is `label`, whatever count or mark follows it. */
const tab = (screen: Screen, label: string) =>
  screen.getByRole("tab", { name: new RegExp(`^${label}`) });

/** The tab chosen, by its label; only one is. */
const chosen = (screen: Screen) =>
  screen.getByRole("tab", { selected: true }).element().textContent?.trim();

describe("ContentTabs: roles", () => {
  test("is a named list of tabs, each controlling the panel it names", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    const list = screen.getByRole("tablist", { name: "Fly-in" });
    expect(list.getByRole("tab").elements()).toHaveLength(3);

    const panel = screen.getByRole("tabpanel", { name: "Airports" });
    await expect
      .element(panel)
      .toHaveTextContent("Airport Anderson and Bloomington");
    await expect
      .element(tab(screen, "Airports"))
      .toHaveAttribute("aria-controls", panel.element().id);
  });

  test("shows the first tab's panel until another is chosen, one at a time", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await expect
      .element(tab(screen, "Airports"))
      .toHaveAttribute("aria-selected", "true");
    await tab(screen, "Staff").click();
    await expect
      .element(tab(screen, "Staff"))
      .toHaveAttribute("aria-selected", "true");
    await expect
      .element(tab(screen, "Airports"))
      .toHaveAttribute("aria-selected", "false");
    await expect.element(screen.getByText("Two controllers")).toBeVisible();
    await expect
      .element(screen.getByText("Anderson and Bloomington"))
      .not.toBeVisible();
    expect(screen.getByRole("tabpanel").elements()).toHaveLength(1);
  });

  test("reads a count and a mark after the label, as part of the name", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await expect
      .element(screen.getByRole("tab", { name: "Preferred routes 12" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("tab", { name: "Staff Full" }))
      .toBeVisible();
  });
});

describe("ContentTabs: the chosen tab", () => {
  test("is set by the page, and read by it", async () => {
    const screen = await renderIn("light", ContentTabs, { selected: "routes" });
    expect(chosen(screen)).toMatch(/^Preferred routes/);

    await tab(screen, "Airports").click();
    await expect
      .element(screen.getByTestId("chosen"))
      .toHaveTextContent("airports");

    await screen.getByRole("button", { name: "Show staff" }).click();
    await expect.element(screen.getByText("Two controllers")).toBeVisible();
  });

  test("tells the page the first tab when it chose none", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await expect
      .element(screen.getByTestId("chosen"))
      .toHaveTextContent("airports");
  });

  test("is the first while the chosen one is left out, and comes back with it", async () => {
    const screen = await renderIn("light", ContentTabs, {
      selected: "airports",
      short: true,
    });
    expect(chosen(screen)).toMatch(/^Preferred routes/);
    await expect.element(screen.getByText("Twelve routes")).toBeVisible();

    await screen.rerender({ short: false });
    expect(chosen(screen)).toBe("Airports");
  });

  test("keeps every panel's content mounted", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await screen.getByRole("textbox", { name: "Airport" }).fill("KAID");
    await tab(screen, "Staff").click();
    await tab(screen, "Airports").click();
    await expect
      .element(screen.getByRole("textbox", { name: "Airport" }))
      .toHaveValue("KAID");
  });

  test("is in the server's HTML, beside the hidden panels", async () => {
    const html = await commands.serverRender(
      "/src/lib/ContentTabs/ContentTabs.test.svelte",
      { selected: "staff" },
    );
    const page = new DOMParser().parseFromString(html, "text/html");
    const shown = [...page.querySelectorAll("[role=tabpanel]")].map(
      (panel) => !panel.hasAttribute("hidden"),
    );
    expect(shown).toEqual([false, false, true]);
  });
});

describe("ContentTabs: keys", () => {
  test("is one stop for Tab, at the chosen tab, then its panel", async () => {
    const screen = await renderIn("light", ContentTabs, { selected: "routes" });
    await userEvent.tab(); // The page's own button.
    await userEvent.tab();
    await expect
      .element(screen.getByRole("tab", { selected: true }))
      .toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole("tabpanel")).toHaveFocus();
  });

  test("moves and chooses with the arrow keys, Home and End, round the ends", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await tab(screen, "Airports").click();
    for (const [key, label] of [
      ["{ArrowRight}", /^Preferred routes/],
      ["{ArrowRight}", /^Staff/],
      ["{ArrowRight}", /^Airports/],
      ["{ArrowLeft}", /^Staff/],
      ["{ArrowLeft}", /^Preferred routes/],
      ["{Home}", /^Airports/],
      ["{End}", /^Staff/],
    ] as const) {
      await userEvent.keyboard(key);
      await expect
        .element(screen.getByRole("tab", { selected: true }))
        .toHaveFocus();
      expect(chosen(screen)).toMatch(label);
    }
  });

  // Alt+Left is the browser's Back.
  test("leaves the browser's own shortcuts alone", async () => {
    const screen = await renderIn("light", ContentTabs, { selected: "routes" });
    const list = screen.getByRole("tablist").element();
    const prevented: boolean[] = [];
    list.addEventListener("keydown", (event) => {
      prevented.push(event.defaultPrevented);
      event.preventDefault();
    });
    (
      screen.getByRole("tab", { selected: true }).element() as HTMLElement
    ).focus();
    await userEvent.keyboard(
      "{Alt>}{ArrowLeft}{/Alt}{Control>}{End}{/Control}",
    );
    expect(prevented).not.toContain(true);
    expect(chosen(screen)).toMatch(/^Preferred routes/);
  });
});

describe("ContentTabs: looks", () => {
  // Not by colour alone (WCAG 1.4.1), as Tabs.
  test("shows the chosen tab with a bar and bold text", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await expect.element(tab(screen, "Airports")).toHaveStyle({
      borderBottomStyle: "solid",
      borderBottomWidth: "2px",
      borderBottomColor: role("link", "light"),
      color: role("foreground", "light"),
      fontWeight: "600",
    });
    const staff = tab(screen, "Staff");
    await expect.element(staff).toHaveStyle({
      borderBottomColor: "rgba(0, 0, 0, 0)", // transparent
      color: role("muted-foreground", "light"),
      fontWeight: "400",
    });
    await userEvent.hover(staff);
    await expect
      .element(staff)
      .toHaveStyle({ color: role("foreground", "light") });
  });

  test("draws a count on the muted fill", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    await expect.element(screen.getByText("12", { exact: true })).toHaveStyle({
      backgroundColor: role("muted", "light"),
      color: role("foreground-soft", "light"),
    });
  });

  // The `ring` role, inset so the scrolling row doesn't clip it.
  test("shows an inset ring outline on a tab and a panel reached by keyboard", async () => {
    const screen = await renderIn("light", ContentTabs, { selected: "routes" });
    const ring = {
      outlineStyle: "solid",
      outlineColor: role("ring", "light"),
      outlineOffset: "-2px",
    };
    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(screen.getByRole("tab", { selected: true }))
      .toHaveStyle(ring);
    await userEvent.tab();
    await expect.element(screen.getByRole("tabpanel")).toHaveStyle(ring);
  });

  test("each tab is at least 44px tall and wide", async () => {
    const screen = await renderIn("light", ContentTabs, {});
    for (const element of screen.getByRole("tab").elements()) {
      const box = element.getBoundingClientRect();
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
  });

  test("adds a caller's class and attributes to its box", async () => {
    const screen = await renderIn("light", ContentTabs, {
      id: "fly-in",
      class: "mb-6",
    });
    const box = screen.container.querySelector("#fly-in")!;
    expect(box).toContainElement(screen.getByRole("tablist").element());
    expect(box).toHaveStyle({ marginBottom: "24px" });
  });

  // Without a narrow container it can't overflow; in a grid, an item grows
  // to its content unless told not to.
  test("scrolls its row sideways, to the chosen tab, rather than wrap or widen a grid", async () => {
    const screen = await renderIn("light", ContentTabs, { selected: "staff" });
    screen.container.style.cssText = "display: grid; width: 180px";
    const row = screen.getByRole("tablist").element();
    expect(row.getBoundingClientRect().width).toBeLessThanOrEqual(180);
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
    expect(
      screen.getByRole("tab", { name: "Preferred routes 12" }).element()
        .clientHeight,
    ).toBeLessThan(60); // one line

    await tab(screen, "Airports").click();
    expect(row.scrollLeft).toBe(0);
    await screen.getByRole("button", { name: "Show staff" }).click();
    const edge = row.getBoundingClientRect().right;
    await expect
      .poll(() => tab(screen, "Staff").element().getBoundingClientRect().right)
      .toBeLessThanOrEqual(edge + 1);
  });
});

describe("ContentTabs: sticking", () => {
  test.each([
    ["pixels", 40],
    ["a CSS length", "2.5rem"],
  ])("its row stops under a height given in %s", async (_, stickyTop) => {
    const screen = await renderIn("light", ContentTabs, {
      above: 300,
      panelHeight: 3000,
      stickyTop,
    });
    scrollTo(0, 900);
    const row = screen.getByRole("tablist");
    expectAt(row.element().getBoundingClientRect().top, 40);
    // Opaque, so the panel doesn't show through.
    await expect
      .element(row)
      .toHaveStyle({ backgroundColor: role("background", "light") });
  });

  test("its row scrolls away when given none", async () => {
    const screen = await renderIn("light", ContentTabs, {
      above: 300,
      panelHeight: 3000,
    });
    scrollTo(0, 900);
    const row = screen.getByRole("tablist").element();
    expect(row.getBoundingClientRect().bottom).toBeLessThan(0);
  });
});

describe("ContentTabs: scroll places", () => {
  const long = { above: 300, panelHeight: 3000, stickyTop: 40 };
  const top = (element: Element) => element.getBoundingClientRect().top;

  test("each tab keeps its own, and starts under the row", async () => {
    const screen = await renderIn("light", ContentTabs, long);
    const row = screen.getByRole("tablist").element();
    scrollTo(0, 900);

    await tab(screen, "Preferred routes").click();
    expectAt(top(row), 40);
    const panel = screen.getByRole("tabpanel").element();
    expectAt(top(panel), row.getBoundingClientRect().bottom);
    scrollTo(0, 1500);

    await tab(screen, "Airports").click();
    expectAt(scrollY, 900);
    await tab(screen, "Preferred routes").click();
    expectAt(scrollY, 1500);
  });

  test("a tab's is kept through one too short to scroll", async () => {
    const screen = await renderIn("light", ContentTabs, long);
    scrollTo(0, 900);
    await tab(screen, "Staff").click();
    expect(scrollY).toBeLessThan(900);
    await tab(screen, "Airports").click();
    expectAt(scrollY, 900);
  });

  test("a tab's is kept when the page chooses, and by keyboard", async () => {
    const screen = await renderIn("light", ContentTabs, long);
    const button = screen.getByRole("button", { name: "Show staff" });
    scrollTo(0, 900);
    // Not a real click, which would scroll to the button first.
    (button.element() as HTMLElement).click();
    await expect.element(screen.getByText("Two controllers")).toBeVisible();

    (tab(screen, "Staff").element() as HTMLElement).focus();
    await userEvent.keyboard("{Home}");
    expect(chosen(screen)).toBe("Airports");
    expectAt(scrollY, 900);
  });

  test("a tab's moves with the page when the content above grows", async () => {
    const screen = await renderIn("light", ContentTabs, long);
    scrollTo(0, 900);
    await tab(screen, "Preferred routes").click();
    await screen.rerender({ above: 500 });
    await tab(screen, "Airports").click();
    expectAt(scrollY, 1100);
  });

  test("the page stays put while the row isn't at the top", async () => {
    const screen = await renderIn("light", ContentTabs, long);
    scrollTo(0, 100);
    await tab(screen, "Preferred routes").click();
    expect(scrollY).toBe(100);
  });

  test("the page stays put when the tabs are in a pane that scrolls itself", async () => {
    const screen = await renderIn("light", ContentTabs, {
      above: 300,
      panelHeight: 3000,
      inPane: true,
    });
    screen.container.style.minHeight = "3000px";
    scrollTo(0, 400); // past the top of the row
    (tab(screen, "Preferred routes").element() as HTMLElement).click();
    await expect.element(screen.getByText("Twelve routes")).toBeInTheDocument();
    expect(chosen(screen)).toMatch(/^Preferred routes/);
    expect(scrollY).toBe(400);
  });
});
