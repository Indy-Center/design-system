<script lang="ts" module>
  import type { Snippet } from "svelte";

  /** One step: what it is, and where it stands. */
  export type Step = {
    /** What the step is: "Rating exam". */
    label: string;
    /**
     * Whether the step is behind them (`done`), the one they're on
     * (`current`) or to come (`upcoming`); or `unmet` (tried and not met),
     * `skipped` (not needed), `cancelled`, or `note` (a line in the history
     * that isn't a stage).
     */
    state:
      | "done"
      | "current"
      | "upcoming"
      | "unmet"
      | "skipped"
      | "cancelled"
      | "note";
    /**
     * What a screen reader says after the label, shown to no one: "not
     * passed", "credited". Without it a `done` step says "done", a `current`
     * one "current step", an `upcoming` one nothing, and the other states
     * their own name.
     */
    said?: string | null;
    /** A line under the label: who, or what happens next. A snippet for more than text. */
    detail?: string | Snippet | null;
    /** When the step happened, beside the label: text, or a snippet such as a `Time`. */
    date?: string | Snippet | null;
    /** A link under the date: where to read more about the step. */
    link?: { href: string; text: string } | null;
  };
</script>

<script lang="ts">
  import type { HTMLOlAttributes } from "svelte/elements";
  import Icon from "../Icon/Icon.svelte";
  import Link from "../Link/Link.svelte";

  type Props = Omit<HTMLOlAttributes, "children"> & {
    /** The steps, first to last. */
    steps: Step[];
  };

  let { steps, class: className, ...rest }: Props = $props();

  // Each state, to the eye and to readers. The icons are MDI's check-circle,
  // record-circle, circle-outline, close-circle, skip-next-circle, cancel and
  // circle-medium: each state has its own shape, so it isn't told by colour
  // alone. `said` follows the label for readers only.
  const looks = {
    done: {
      path: "M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10s10-4.5 10-10S17.5 2 12 2m-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8z",
      icon: "text-success",
      label: "font-medium text-foreground",
      ariaCurrent: undefined,
      said: "done",
    },
    current: {
      path: "M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2m0 7a3 3 0 0 1 3 3a3 3 0 0 1-3 3a3 3 0 0 1-3-3a3 3 0 0 1 3-3",
      icon: "text-info",
      label: "font-medium text-foreground",
      ariaCurrent: "step",
      // Not every reader says aria-current on a list item, so it's in
      // words too.
      said: "current step",
    },
    upcoming: {
      path: "M12 20a8 8 0 0 1-8-8a8 8 0 0 1 8-8a8 8 0 0 1 8 8a8 8 0 0 1-8 8m0-18A10 10 0 0 0 2 12a10 10 0 0 0 10 10a10 10 0 0 0 10-10A10 10 0 0 0 12 2",
      icon: "text-muted-foreground",
      label: "text-muted-foreground",
      ariaCurrent: undefined,
      said: undefined,
    },
    // No visible word says unmet: the cross and the readers' text do.
    unmet: {
      path: "M12 2C17.53 2 22 6.47 22 12C22 17.53 17.53 22 12 22C6.47 22 2 17.53 2 12C2 6.47 6.47 2 12 2M15.59 7L12 10.59L8.41 7L7 8.41L10.59 12L7 15.59L8.41 17L12 13.41L15.59 17L17 15.59L13.41 12L17 8.41L15.59 7Z",
      icon: "text-warning",
      label: "font-medium text-foreground",
      ariaCurrent: undefined,
      said: "unmet",
    },
    skipped: {
      path: "M12 2A10 10 0 0 0 2 12A10 10 0 0 0 12 22A10 10 0 0 0 22 12A10 10 0 0 0 12 2M8 8L13 12L8 16M14 8H16V16H14",
      icon: "text-success",
      label: "font-medium text-foreground",
      ariaCurrent: undefined,
      said: "skipped",
    },
    cancelled: {
      path: "M12 2C17.5 2 22 6.5 22 12S17.5 22 12 22 2 17.5 2 12 6.5 2 12 2M12 4C10.1 4 8.4 4.6 7.1 5.7L18.3 16.9C19.3 15.5 20 13.8 20 12C20 7.6 16.4 4 12 4M16.9 18.3L5.7 7.1C4.6 8.4 4 10.1 4 12C4 16.4 7.6 20 12 20C13.9 20 15.6 19.4 16.9 18.3Z",
      icon: "text-muted-foreground",
      label: "text-muted-foreground",
      ariaCurrent: undefined,
      said: "cancelled",
    },
    note: {
      path: "M12 8A4 4 0 0 0 8 12A4 4 0 0 0 12 16A4 4 0 0 0 16 12A4 4 0 0 0 12 8Z",
      icon: "text-muted-foreground",
      label: "font-medium text-foreground",
      ariaCurrent: undefined,
      said: "note",
    },
  } as const;
</script>

<!-- Preflight takes the list style off, and Safari then stops calling it a
     list, so the role is said again. -->
<!-- svelte-ignore a11y_no_redundant_roles -->
<ol role="list" {...rest} class={["text-sm", className]}>
  {#each steps as step, index (index)}
    {@const look = looks[step.state]}
    {@const said = step.said || look.said}
    <li
      aria-current={look.ariaCurrent}
      class="relative flex gap-3 pb-5 last:pb-0"
    >
      {#if index < steps.length - 1}
        <!-- The line down to the next step. -->
        <span
          aria-hidden="true"
          class="absolute top-6 bottom-0.5 left-2.5 w-px bg-border"
        ></span>
      {/if}
      <Icon path={look.path} size={20} class={look.icon} />
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-baseline justify-between gap-x-3">
          <span class={look.label}>
            {step.label}
            {#if said}
              <span class="sr-only">({said})</span>
            {/if}
          </span>
          {#if step.date || step.link}
            <!-- At the right edge, when they wrap below the label too, so
                 every step's date and link line up. -->
            <span class="ml-auto flex flex-col items-end text-right text-xs">
              {#if step.date}
                <span class="text-muted-foreground"
                  >{@render words(step.date)}</span
                >
              {/if}
              {#if step.link}
                <Link
                  href={step.link.href}
                  class="inline-flex min-h-11 min-w-11 items-center justify-end"
                  >{step.link.text}</Link
                >
              {/if}
            </span>
          {/if}
        </div>
        {#if step.detail}
          <p class="mt-0.5 text-xs text-muted-foreground">
            {@render words(step.detail)}
          </p>
        {/if}
      </div>
    </li>
  {/each}
</ol>

{#snippet words(
  said: string | Snippet,
)}{#if typeof said === "string"}{said}{:else}{@render said()}{/if}{/snippet}
