<script lang="ts">
  import { DEV } from "esm-env";
  import type { HTMLAttributes } from "svelte/elements";
  import Badge from "../Badge/Badge.svelte";
  import ProgressBar from "../ProgressBar/ProgressBar.svelte";
  import { now } from "../Time/now.svelte.js";
  import { timerState } from "./timer.js";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    /** When it started: a `Date`, an ISO string or milliseconds since the epoch. */
    started: Date | string | number;
    /** What is being timed, shown with the bar and read out with the time: "Briefing". */
    label: string;
    /** The planned length in minutes, over 0. Without it, the timer shows time gone only. */
    planned?: number;
  };

  let { started, label, planned, class: className, ...rest }: Props = $props();

  const view = $derived(
    timerState(new Date(started).getTime(), now().getTime(), planned),
  );

  // A bad start shows nothing rather than breaking the page, as Time's does.
  $effect(() => {
    if (DEV && !view) console.warn("Timer: started is not a date:", started);
  });

  // Told once, when the planned time comes, and not again as the minutes
  // pass: the text is set the first time and then left alone.
  const reached = $derived(view?.badge !== undefined);
</script>

<!-- The badge comes last, and goes below the bar in a narrow column, so the
     time doesn't move when the badge appears or its words change. -->
<div
  {...rest}
  class={[
    "flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1 sm:gap-x-4",
    className,
  ]}
>
  {#if view}
    <!-- Words alone on a phone, and wherever there is no planned time to fill
         a bar. -->
    <span
      class={[
        "font-mono text-sm text-foreground-soft",
        view.bar && "sm:hidden",
      ]}><span class="sr-only">{label}: </span><span>{view.text}</span></span
    >
  {/if}
  {#if view?.bar}
    <ProgressBar
      {label}
      value={view.bar.value}
      max={view.bar.max}
      valueText={view.text}
      class="w-56 max-w-full max-sm:hidden"
    />
  {/if}
  {#if view?.badge}
    <!-- As wide for each of its words, so nothing after it moves either: its
         longest ones sit unseen in the same cell, whatever the font. -->
    <Badge size="sm" variant="yellow" class="whitespace-nowrap"
      ><span
        class="grid justify-items-center before:invisible before:[grid-area:1/1] before:content-['At_planned_time']"
        ><span class="[grid-area:1/1]">{view.badge}</span></span
      ></Badge
    >
  {/if}
  <span role="status" class="sr-only"
    >{reached ? "Planned time reached" : ""}</span
  >
</div>
