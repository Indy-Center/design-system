<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import Badge from "../Badge/Badge.svelte";
  import ProgressBar from "../ProgressBar/ProgressBar.svelte";
  import { now } from "../Time/now.svelte.js";
  import { timerState } from "./timer.js";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    /** When it started: a `Date`, an ISO string or milliseconds since the epoch. */
    started: Date | string | number;
    /** The planned length in minutes. Without it, the timer shows time gone only. */
    planned?: number;
    /** What is being timed, read out with the time: "Lesson time" by default. */
    label?: string;
  };

  let {
    started,
    planned,
    label = "Lesson time",
    class: className,
    ...rest
  }: Props = $props();

  const view = $derived(
    timerState(new Date(started).getTime(), now().getTime(), planned),
  );

  // Told once, when the planned time comes, and not again as the minutes
  // pass: the text is set the first time and then left alone.
  const reached = $derived(view.phase === "at" || view.phase === "over");
</script>

<div {...rest} class={["flex items-center gap-2 sm:gap-4", className]}>
  {#if view.badge}
    <Badge size="sm" variant="yellow">{view.badge}</Badge>
  {/if}
  <!-- Words alone on a phone, and wherever there is no planned time to fill
       a bar. -->
  <span
    class={[
      "font-mono text-sm text-foreground-soft",
      planned !== undefined && "sm:hidden",
    ]}><span class="sr-only">{label}: </span><span>{view.text}</span></span
  >
  {#if planned !== undefined}
    <ProgressBar
      {label}
      value={view.value}
      max={planned}
      valueText={view.text}
      class="w-56 max-sm:hidden"
    />
  {/if}
  <span role="status" class="sr-only"
    >{reached ? "Planned time reached" : ""}</span
  >
</div>
