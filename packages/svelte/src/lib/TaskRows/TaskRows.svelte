<script lang="ts" module>
  /** Where to read about a task: a place in a source, linked when it has an address. */
  export type TaskCitation = {
    /** The source's name, shown before `text`. */
    source?: string | null;
    /** The place in it, or its title: "Chapter 2". */
    text: string;
    /** Where it is read. Only a relative, `http`, `https`, `mailto` or `tel` address is linked. */
    url?: string | null;
  };

  /** A task, in a row of its own. */
  export type TaskRow = {
    kind: "task";
    /** The row's id, unique on the page, to link and scroll to. */
    id: string;
    /** The task's number: "2.1.3". */
    number: string;
    /** What the task is called. */
    name: string;
    /** Whether it can be left out. Shown as a badge; required has none. */
    optional?: boolean;
    /** The KNOW line. Not shown when it has no text. */
    knowledge?: string | null;
    /** The DO line. Not shown when it has no text. */
    skill?: string | null;
    /** The READ line. Not shown when none has any text. */
    citations?: TaskCitation[] | null;
    /** Plain text for teachers only. Left out when it has no text. */
    teacherNotes?: string | null;
  };

  /** A task with no statements of its own, standing over the tasks after it: a number and a name. */
  export type TaskHeading = {
    kind: "heading";
    /** The row's id, unique on the page. */
    id: string;
    /** Its number: "2.1". */
    number: string;
    /** What it is called. */
    name: string;
  };

  /** An area of tasks, which folds. */
  export type TaskArea = {
    /** The area's number: "2". Unique in the list: its fold is remembered by it. */
    number: string;
    /** What the area is called. */
    name?: string | null;
    /** The text at the end of its line: "3 of 12 graded". How many tasks it has by default. */
    count?: string | null;
    /** Its tasks and headings, in order. */
    rows: (TaskRow | TaskHeading)[];
  };
</script>

<script lang="ts">
  import { mdiChevronRight } from "@mdi/js";
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { SvelteSet } from "svelte/reactivity";
  import Badge from "../Badge/Badge.svelte";
  import Heading from "../Heading/Heading.svelte";
  import Icon from "../Icon/Icon.svelte";
  import Link from "../Link/Link.svelte";
  import { isTrustedUrl } from "../RichText/draw.js";
  import TeacherNote from "../TeacherNote/TeacherNote.svelte";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
    /** The areas, first to last. */
    areas: TaskArea[];
    /** The area headings' place in the page's outline: `h2` to `h5`. A task's name is one level under. */
    level: 2 | 3 | 4 | 5;
    /** The app's own controls beneath a task, given the task. Without it the rows are read-only. */
    children?: Snippet<[TaskRow]>;
  };

  let { areas, level, children, class: className, ...rest }: Props = $props();

  // The folded areas, by number: kept here rather than in each <details>, so
  // an area the app leaves out for a while comes back as it was.
  const folded = new SvelteSet<string>();

  /** Opens the area holding the row with this id, at once, so whatever comes next can scroll to it. Whether it was folded. */
  function reveal(id: string): boolean {
    if (!areas.some((area) => area.rows.some((row) => row.id === id)))
      return false;
    const details = document.getElementById(id)?.closest("details");
    if (!details || details.open) return false;
    details.open = true;
    return true;
  }

  /** Scrolls to a task, by its id, opening its area first if it is folded. */
  export function scrollToTask(id: string) {
    reveal(id);
    document.getElementById(id)?.scrollIntoView();
  }

  function idIn(hash: string): string {
    const id = hash.slice(1);
    try {
      return decodeURIComponent(id);
    } catch {
      return id;
    }
  }

  // Not every browser opens a <details> to show the target inside it, and a
  // router that scrolls by itself never asks the browser to. So a link's area
  // is opened before anything follows the link (capture), and for an address
  // that changed without a click, after the browser tried.
  function onclickcapture(event: MouseEvent) {
    const link = event.target instanceof Element && event.target.closest("a");
    if (
      link instanceof HTMLAnchorElement &&
      link.hash &&
      link.origin === location.origin &&
      link.pathname === location.pathname
    )
      reveal(idIn(link.hash));
  }

  function onhashchange() {
    const id = idIn(location.hash);
    if (reveal(id)) document.getElementById(id)?.scrollIntoView();
  }

  const has = (text: string | null | undefined) => Boolean(text?.trim());

  const citationText = ({ source, text }: TaskCitation) =>
    [source, text].filter(has).join(" · ");

  function count({ rows }: TaskArea): string {
    const tasks = rows.filter((row) => row.kind === "task").length;
    return `${tasks} ${tasks === 1 ? "task" : "tasks"}`;
  }

  // The two columns every row shares, lined up down the whole list: the
  // number and the labels, then the text. An area's line shares their edges.
  const edges = "px-4 @2xl:px-6";
  const columns = `grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4 gap-y-2 ${edges}`;
  // The notes and controls take both columns where the list is narrow.
  const wide = "col-span-full min-w-0 @sm:col-[2]";
  const numberClass =
    "text-right font-mono text-sm font-normal whitespace-nowrap text-muted-foreground";
  const labelClass =
    "pt-1 text-right text-xs font-bold tracking-wider text-muted-foreground uppercase";
</script>

<svelte:window {onclickcapture} {onhashchange} />

<div {...rest} class={["@container space-y-4 text-foreground-soft", className]}>
  {#each areas as area (area.number)}
    <!-- The group is named, so a closed group in the app's own controls (a
         Disclosure) isn't styled as open by the area round it. -->
    <details
      bind:open={
        () => !folded.has(area.number),
        (open) => (open ? folded.delete(area.number) : folded.add(area.number))
      }
      class="group/area overflow-hidden rounded-lg border border-border bg-card"
    >
      <summary
        class={[
          "flex min-h-11 cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 py-4",
          edges,
          "[&::-webkit-details-marker]:hidden",
          "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        ]}
      >
        <span class="inline-flex self-center text-muted-foreground">
          <Icon
            path={mdiChevronRight}
            size={20}
            class="motion-safe:transition-transform group-open/area:rotate-90"
          />
        </span>
        <span class={numberClass}>{area.number}</span>
        {#if area.name}
          <Heading {level} look={4} class="min-w-0 flex-1 basis-40"
            >{area.name}</Heading
          >
        {/if}
        <span class="ml-auto text-sm text-muted-foreground">
          {has(area.count) ? area.count : count(area)}
        </span>
      </summary>
      <!-- Preflight takes the list style off, and Safari then stops calling
           it a list, so the role is said again. -->
      <!-- svelte-ignore a11y_no_redundant_roles -->
      <ol role="list" class="divide-y divide-border border-t border-border">
        {#each area.rows as row (row.id)}
          {#if row.kind === "heading"}
            <li
              id={row.id}
              class={[
                columns,
                "bg-background py-3 text-sm font-bold text-foreground",
              ]}
            >
              <span class={numberClass}>{row.number}</span>
              <span>{row.name}</span>
            </li>
          {:else}
            {@render task(row)}
          {/if}
        {/each}
      </ol>
    </details>
  {/each}
</div>

{#snippet task(row: TaskRow)}
  {@const citations = (row.citations ?? []).filter((c) => has(citationText(c)))}
  <li id={row.id} class={[columns, "py-4"]}>
    <span class={[numberClass, "leading-6"]}>{row.number}</span>
    <Heading
      level={(level + 1) as 3 | 4 | 5 | 6}
      look={4}
      class="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1"
    >
      {row.name}
      {#if row.optional}
        <Badge size="sm" variant="gray">Optional</Badge>
      {/if}
    </Heading>
    {#if has(row.knowledge)}
      <span class={labelClass}>Know</span>
      <p class="min-w-0">{row.knowledge}</p>
    {/if}
    {#if has(row.skill)}
      <span class={labelClass}>Do</span>
      <p class="min-w-0">{row.skill}</p>
    {/if}
    {#if citations.length > 0}
      <span class={labelClass}>Read</span>
      <!-- Each link is a 44px target. The margins take back the room that
           adds, down to the gap, so a line of them is as tall as the text. -->
      <!-- svelte-ignore a11y_no_redundant_roles -->
      <ul
        role="list"
        class="-mt-3 -mb-2 flex min-w-0 flex-wrap gap-x-4 text-sm"
      >
        {#each citations as citation, index (index)}
          <li class="flex min-h-11 min-w-0 items-center wrap-anywhere">
            {#if citation.url && isTrustedUrl(citation.url)}
              <Link
                href={citation.url}
                target="_blank"
                rel="noopener noreferrer"
                class="flex min-h-11 min-w-11 items-center"
                ><span
                  >{citationText(citation)}<span class="sr-only">
                    (opens in a new tab)</span
                  ></span
                ></Link
              >
            {:else}
              {citationText(citation)}
            {/if}
          </li>
        {/each}
      </ul>
    {/if}
    <TeacherNote note={row.teacherNotes} class={wide} />
    {#if children}
      <div class={[wide, "empty:hidden"]}>{@render children(row)}</div>
    {/if}
  </li>
{/snippet}
