<script lang="ts" module>
  import type { Snippet } from "svelte";

  /** One tab: its label, and the content it shows. */
  export type ContentTab = {
    /** What `selected` calls it: "routes". */
    id: string;
    /** Its words: one or two. */
    label: string;
    /** What it shows. Stays mounted while another tab is shown. */
    content: Snippet;
    /** A number after the label, such as how many rows it holds. */
    count?: number;
    /** A small mark after the label, such as an `Icon` with a `label`. */
    mark?: Snippet;
  };
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    /** What the tabs switch between, for screen readers: "Event". */
    label: string;
    /** The tabs, in order. */
    items: ContentTab[];
    /** The chosen tab's `id`, bindable. The first tab's if left out. */
    selected?: string;
    /**
     * Sticks the row this far from the top of what scrolls, under a bar
     * that sticks there: pixels, or a CSS length. Left out, it scrolls away.
     */
    stickyTop?: number | string;
  };

  let {
    label,
    items,
    selected = $bindable(),
    stickyTop,
    class: className,
    ...rest
  }: Props = $props();

  const uid = $props.id();

  // A chosen tab that isn't there now (a page may show fewer on a wide
  // screen) is kept, for when it comes back.
  const shown = $derived(
    items.find((item) => item.id === selected) ?? items[0],
  );

  // So a page that chose none reads the one shown, on the server too.
  (() => (selected ??= items[0]?.id))();

  let start: HTMLDivElement;
  let row: HTMLDivElement;

  // Each tab's place: how far the page is scrolled past the point where the
  // row reaches its stop (or the window's top), so it still holds if the
  // content above the tabs grows.
  const places = new Map<string, number>();
  let onScreen: string | undefined;
  let turned: { past: number; place: number } | undefined;

  /** How far the page must scroll for the row to reach its stop. */
  function stop() {
    // `start`, not the row: a stuck row has moved.
    const under =
      stickyTop === undefined ? 0 : parseFloat(getComputedStyle(row).top) || 0;
    return start.getBoundingClientRect().top + scrollY - under;
  }

  /** Whether the page scrolls the tabs, rather than a pane or a dialog they're in. */
  function pageScrolls() {
    for (
      let box = start.parentElement;
      box && box !== document.body;
      box = box.parentElement
    ) {
      const { overflowY, position } = getComputedStyle(box);
      if (/auto|scroll/.test(overflowY) || /fixed|sticky/.test(position))
        return false;
    }
    return true;
  }

  // The place is read before the panels change, as a shorter panel may
  // move the page; the next tab's is put back once they have.
  $effect.pre(() => {
    const next = shown?.id;
    untrack(() => {
      if (onScreen !== undefined && next !== undefined && next !== onScreen) {
        if (pageScrolls()) {
          const past = scrollY - stop();
          places.set(onScreen, past);
          turned = { past, place: places.get(next) ?? 0 };
        }
      }
      onScreen = next;
    });
  });

  $effect(() => {
    void shown?.id;
    if (!turned) return;
    const { past, place } = turned;
    turned = undefined;
    // With the row below its stop and nowhere to go back to, the page stays.
    if (past <= 0 && place <= 0) return;
    const top = untrack(stop) + Math.max(place, 0);
    scrollTo({ top, behavior: "instant" });
  });

  // Brings the chosen tab into view in a row that scrolls sideways. Not
  // scrollIntoView, nor focus()'s own scroll: those move the page as well.
  $effect(() => {
    void shown?.id;
    const tab = row.querySelector("[aria-selected='true']");
    if (!tab) return;
    const at = tab.getBoundingClientRect();
    const view = row.getBoundingClientRect();
    if (at.left < view.left) row.scrollLeft += at.left - view.left;
    else if (at.right > view.right) row.scrollLeft += at.right - view.right;
  });

  function onkeydown(event: KeyboardEvent, index: number) {
    // The browser's own shortcuts: Alt+Left is Back.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const last = items.length - 1;
    const to = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    selected = items[to].id;
    row
      .querySelectorAll<HTMLElement>("[role='tab']")
      [to].focus({ preventScroll: true });
  }
</script>

<div {...rest} class={className}>
  <!-- Where the row is when it isn't stuck. -->
  <div bind:this={start}></div>
  <!-- Sized by its container, not its tabs, so a grid or flex parent doesn't
       grow past a phone's width to fit them; it scrolls sideways instead. -->
  <div
    bind:this={row}
    role="tablist"
    aria-label={label}
    style:top={typeof stickyTop === "number" ? `${stickyTop}px` : stickyTop}
    class={[
      "flex [contain:inline-size] overflow-x-auto border-b border-border px-1",
      stickyTop !== undefined && "sticky z-20 bg-background",
    ]}
  >
    {#each items as item, i (item.id)}
      {@const isShown = item === shown}
      <button
        type="button"
        role="tab"
        id="{uid}-tab-{i}"
        aria-controls="{uid}-panel-{i}"
        aria-selected={isShown}
        tabindex={isShown ? 0 : -1}
        onclick={() => (selected = item.id)}
        onkeydown={(event) => onkeydown(event, i)}
        class={[
          "inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 border-b-2 px-3 text-sm whitespace-nowrap",
          isShown
            ? "border-link font-semibold text-foreground"
            : "border-transparent text-muted-foreground hover:text-foreground",
          // Inset, so the scrolling row doesn't clip it.
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        ]}
      >
        {item.label}
        {#if item.count !== undefined}
          <span
            class="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground-soft"
            >{item.count}</span
          >
        {/if}
        {@render item.mark?.()}
      </button>
    {/each}
  </div>

  {#each items as item, i (item.id)}
    <div
      role="tabpanel"
      id="{uid}-panel-{i}"
      aria-labelledby="{uid}-tab-{i}"
      tabindex="0"
      hidden={item !== shown}
      class="focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {@render item.content()}
    </div>
  {/each}
</div>
