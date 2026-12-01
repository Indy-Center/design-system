import { tick, type ComponentProps } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { NOW, pinClockInIndianapolis } from "../../../test/clock.ts";
import { role } from "../../../test/roles.ts";
import { renderIn } from "../../../test/schemes.ts";
import Timer from "./Timer.svelte";

pinClockInIndianapolis();
afterEach(() => page.viewport(414, 896));

const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

type Props = ComponentProps<typeof Timer>;
const draw = (props: Omit<Props, "label"> & Partial<Pick<Props, "label">>) =>
  renderIn("light", Timer, { label: "Lesson time", ...props });

// The words for each case are timerState's (timer.node.test.ts); here, what
// the component draws and says. A wide screen draws the bar, a phone the
// words.
describe("Timer on a wide screen", () => {
  test("before the planned time: a progress bar saying the time gone, and no badge", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(42),
      planned: 90,
    });
    const bar = screen.getByRole("progressbar", { name: "Lesson time" });
    await expect.element(bar).toHaveAttribute("value", "42");
    await expect.element(bar).toHaveAttribute("max", "90");
    await expect.element(bar).toHaveAttribute("aria-valuetext", "0:42 of 1:30");
    expect(screen.container.textContent).not.toContain("Over by");
    expect(screen.container.textContent).not.toContain("At planned time");
  });

  test("at the planned time: a badge with its words, and the bar full", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(90),
      planned: 90,
    });
    // Told by its words, not by colour alone; Badge's own tests hold its
    // yellow to the guide.
    await expect.element(screen.getByText("At planned time")).toBeVisible();
    await expect
      .element(screen.getByRole("progressbar"))
      .toHaveAttribute("value", "90");
  });

  test("past the planned time: says how far over, and the bar stays full", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(102),
      planned: 90,
    });
    await expect.element(screen.getByText("Over by 0:12")).toBeVisible();
    const bar = screen.getByRole("progressbar");
    await expect.element(bar).toHaveAttribute("value", "90");
    await expect.element(bar).toHaveAttribute("aria-valuetext", "1:42 of 1:30");
  });

  test("started in the past: counts from then", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(125).toISOString(),
      planned: 180,
    });
    await expect
      .element(screen.getByRole("progressbar"))
      .toHaveAttribute("aria-valuetext", "2:05 of 3:00");
  });

  test("a label names what is timed", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(5),
      planned: 10,
      label: "Briefing",
    });
    await expect
      .element(screen.getByRole("progressbar", { name: "Briefing" }))
      .toBeVisible();
  });

  test("with no planned time: the time gone alone, no bar and no badge", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({ started: ago(42) });
    await expect.element(screen.getByText("0:42")).toBeVisible();
    expect(screen.container.querySelector("progress")).toBeNull();
    expect(screen.container.textContent).not.toContain("Over by");
  });
});

describe("Timer on a phone", () => {
  test("draws the words alone, with the label for readers, and the badge when over", async () => {
    await page.viewport(390, 844);
    const screen = await draw({
      started: ago(102),
      planned: 90,
    });
    // The bar's own words are there too, but hidden with the bar.
    await expect
      .element(screen.getByText("1:42 of 1:30").first())
      .toBeVisible();
    await expect.element(screen.getByText("Lesson time:")).toBeInTheDocument();
    await expect.element(screen.getByText("Over by 0:12")).toBeVisible();
    expect(
      screen.container
        .querySelector<HTMLElement>("progress")!
        .checkVisibility(),
    ).toBe(false);
  });
});

describe("Timer's announcement", () => {
  test("is empty before the planned time", async () => {
    const screen = await draw({
      started: ago(42),
      planned: 90,
    });
    const status = screen.getByRole("status");
    await expect.element(status).toBeInTheDocument();
    expect(status.element().textContent).toBe("");
  });

  test("says the planned time is reached, and not the badge's words that change each minute", async () => {
    const screen = await draw({
      started: ago(102),
      planned: 90,
    });
    const status = screen.getByRole("status");
    await expect.element(status).toHaveTextContent("Planned time reached");
    expect(status.element().textContent).not.toContain("Over by");
  });

  test("says it at exactly the planned time, and not a half minute before", async () => {
    const at = await draw({
      started: ago(90),
      planned: 90,
    });
    await expect
      .element(at.getByRole("status"))
      .toHaveTextContent("Planned time reached");
    at.unmount();
    // Half a minute short: 89 whole minutes so far, though the clock's
    // minute has turned 90 times.
    const short = await draw({
      started: new Date(ago(90).getTime() + 30_000),
      planned: 90,
    });
    const status = short.getByRole("status");
    await expect.element(status).toBeInTheDocument();
    expect(status.element().textContent).toBe("");
    expect(short.container.textContent).not.toContain("At planned time");
  });

  test("says the same words at the planned time as at any later one, so a later minute adds nothing", async () => {
    const at = await draw({
      started: ago(90),
      planned: 90,
    });
    const later = await draw({
      started: ago(95),
      planned: 90,
    });
    const words = (screen: typeof at) =>
      screen.container.querySelector("[role=status]")!.textContent;
    expect(words(at)).toBe("Planned time reached");
    expect(words(later)).toBe(words(at));
  });

  test("says nothing with no planned time", async () => {
    const screen = await draw({ started: ago(500) });
    const status = screen.getByRole("status");
    await expect.element(status).toBeInTheDocument();
    expect(status.element().textContent).toBe("");
  });
});

describe("Timer as the minutes pass", () => {
  test("tells a screen reader once, when the planned time passes, and not at the later minutes", async () => {
    await page.viewport(1280, 800);
    // Time's clock: only Date and the timers are faked, and move when told.
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(NOW);
    const minute = async () => {
      vi.advanceTimersByTime(60_000);
      await tick();
    };
    // 88.5 minutes gone, of 90.
    const screen = await draw({
      started: new Date(NOW.getTime() - 88.5 * 60_000),
      planned: 90,
    });
    await tick();
    const status = screen.container.querySelector("[role=status]")!;
    const bar = screen.container.querySelector("progress")!;
    expect(status.textContent).toBe("");
    expect(bar.getAttribute("aria-valuetext")).toBe("1:28 of 1:30");

    await minute(); // 89.5: still short
    expect(status.textContent).toBe("");
    expect(bar.getAttribute("aria-valuetext")).toBe("1:29 of 1:30");

    await minute(); // 90.5: the planned time has passed
    expect(status.textContent).toBe("Planned time reached");
    expect(bar.getAttribute("aria-valuetext")).toBe("1:30 of 1:30");

    // From here the region must not be touched again, though the badge and
    // the time move on.
    const changes: string[] = [];
    const touched = new MutationObserver((records) =>
      changes.push(...records.map((r) => r.type)),
    );
    touched.observe(status, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    await minute();
    expect(screen.container.textContent).toContain("Over by 0:01");
    await minute();
    expect(screen.container.textContent).toContain("Over by 0:02");
    await minute();
    expect(screen.container.textContent).toContain("Over by 0:03");
    changes.push(...touched.takeRecords().map((r) => r.type));
    touched.disconnect();
    expect(changes).toEqual([]);
    expect(status.textContent).toBe("Planned time reached");
  });
});

describe("Timer", () => {
  test("a start that isn't a date shows nothing, and doesn't break the page", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const screen = await draw({ started: "not a date", planned: 90 });
    const status = screen.getByRole("status");
    await expect.element(status).toBeInTheDocument();
    expect(status.element().parentElement!.textContent!.trim()).toBe("");
    expect(screen.container.querySelector("progress")).toBeNull();
    expect(warn).toHaveBeenCalledWith(
      "Timer: started is not a date:",
      "not a date",
    );
    warn.mockRestore();
  });

  test("a planned time of 0 is no plan: the words alone", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({ started: ago(3), planned: 0 });
    await expect.element(screen.getByText("0:03")).toBeVisible();
    expect(screen.container.querySelector("progress")).toBeNull();
  });

  test.each([
    ["a bar, on a wide screen", 1280, "progress"],
    ["words, on a phone", 390, "span"],
  ])(
    "as %s, stays still as the badge appears and its words change",
    async (_, width, selector) => {
      await page.viewport(width, 800);
      const at = async (minutes: number) => {
        const screen = await draw({ started: ago(minutes), planned: 90 });
        const box = screen.container
          .querySelector(selector)!
          .getBoundingClientRect();
        const badge = [...screen.container.querySelectorAll("span")].find((e) =>
          /^(At planned|Over by)/.test(e.textContent!.trim()),
        );
        const badgeWidth = badge?.getBoundingClientRect().width;
        screen.unmount();
        return { left: box.left, top: box.top, badgeWidth };
      };
      const before = await at(42);
      const reached = await at(90);
      const over = await at(102);
      const longOver = await at(90 + 12 * 60);
      expect(before.badgeWidth).toBeUndefined();
      expect(reached.badgeWidth).toBeGreaterThan(0);
      for (const later of [reached, over, longOver]) {
        expect(later.left).toBe(before.left);
        expect(later.top).toBe(before.top);
        expect(later.badgeWidth).toBe(reached.badgeWidth);
      }
    },
  );

  test("in a narrow column on a wide screen, the badge goes below the bar, on one line", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({
      started: ago(90),
      planned: 90,
      style: "width: 240px",
      id: "narrow",
    });
    const badge = screen.getByText("At planned time").element();
    const bar = screen.getByRole("progressbar").element();
    const box = screen.container.querySelector<HTMLElement>("#narrow")!;
    expect(badge.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      bar.getBoundingClientRect().bottom,
    );
    expect(badge.getBoundingClientRect().height).toBeLessThan(30);
    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  });

  test("adds a caller's class and attributes to its own", async () => {
    const screen = await draw({
      started: ago(5),
      planned: 10,
      class: "ml-4",
      id: "lesson-timer",
    });
    const root = screen.container.querySelector<HTMLElement>("#lesson-timer")!;
    await expect.element(root).toHaveStyle({ marginLeft: "16px" });
  });

  test("the time gone is foreground-soft", async () => {
    await page.viewport(1280, 800);
    const screen = await draw({ started: ago(42) });
    await expect
      .element(screen.getByText("0:42"))
      .toHaveStyle({ color: role("foreground-soft", "light") });
  });
});
