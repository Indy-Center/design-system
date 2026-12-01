<script lang="ts" module>
  /** A link to a resource an outline item uses. */
  export type OutlineResource = {
    /** What it is called. */
    title: string;
    /** Where it is read. Only a relative, `http`, `https`, `mailto` or `tel` address is linked. */
    url: string;
  };

  /** An item of a lesson outline, with the items under it. Three levels are drawn. */
  export type OutlineItem = {
    /** The item's id, unique in the outline: its tick and its fold are kept by it. */
    id: string;
    /** What the item is called. */
    title: string;
    /** Plain text under the title; line breaks are kept. Not shown when it has no text. */
    body?: string | null;
    /** Links to resources, in order. */
    resources?: OutlineResource[] | null;
    /** Plain text for teachers only. Left out when it has no text. */
    teacherNote?: string | null;
    /** The items under it. */
    items?: OutlineItem[] | null;
  };
</script>

<script lang="ts">
  import { mdiChevronRight } from "@mdi/js";
  import type { HTMLOlAttributes } from "svelte/elements";
  import { SvelteSet } from "svelte/reactivity";
  import Checkbox from "../Checkbox/Checkbox.svelte";
  import Icon from "../Icon/Icon.svelte";
  import Link from "../Link/Link.svelte";
  import { isTrustedUrl } from "../RichText/draw.js";
  import TeacherNote from "../TeacherNote/TeacherNote.svelte";

  type Props = Omit<HTMLOlAttributes, "children"> & {
    /** The top-level items, first to last. */
    items: OutlineItem[];
    /** `full` numbers the top level and shows bodies, resources and teacher notes. `titles` shows only titles. */
    variant?: "full" | "titles";
    /** Which items are ticked, by id, bindable. Without it there are no ticks. */
    ticked?: Record<string, boolean> | null;
  };

  let {
    items,
    variant = "full",
    ticked = $bindable(),
    class: className,
    ...rest
  }: Props = $props();

  const full = $derived(variant === "full");
  const tickable = $derived(ticked != null);

  // The ticked top-level items the reader has opened again, by id: kept here
  // rather than in each <details>, so an item the app leaves out for a while
  // comes back as it was. Ticking folds an item; unticking forgets this,
  // whoever changed the tick (the checkbox, or the app through `ticked`).
  const opened = new SvelteSet<string>();

  $effect.pre(() => {
    for (const id of [...opened]) if (!ticked?.[id]) opened.delete(id);
  });

  function tick(id: string, value: boolean) {
    ticked = { ...ticked, [id]: value };
  }

  const has = (text: string | null | undefined) => Boolean(text?.trim());

  const resourcesOf = (item: OutlineItem) =>
    (item.resources ?? []).filter((resource) => has(resource.title));

  // What is under an item's title, as this variant draws it.
  const hasMore = (item: OutlineItem) =>
    (item.items ?? []).length > 0 ||
    (full &&
      (has(item.body) ||
        has(item.teacherNote) ||
        resourcesOf(item).length > 0));

  const edges = "px-4 @2xl:px-6";
  const numberClass = [
    "text-right font-mono text-sm font-normal whitespace-nowrap text-muted-foreground",
  ];
</script>

<ol
  role="list"
  {...rest}
  class={[
    "@container divide-y divide-border overflow-hidden rounded-lg border border-border bg-card text-foreground-soft",
    className,
  ]}
>
  {#each items as item, index (item.id)}
    {@const folds = tickable && hasMore(item)}
    <li
      class={[
        "py-1",
        edges,
        full && "grid grid-cols-[4rem_minmax(0,1fr)] gap-x-4",
      ]}
    >
      {#if full}
        <span
          class={[
            numberClass,
            "self-start",
            tickable ? "flex min-h-11 items-center justify-end" : "py-3",
          ]}>{index + 1}</span
        >
      {/if}
      <div class={[!tickable && "py-3", "min-w-0"]}>
        {@render title(item, 1)}
        {#if folds && ticked?.[item.id]}
          <!-- The group is named, so nothing inside is styled as open by the
               item round it. -->
          <details
            bind:open={
              () => opened.has(item.id),
              (open) => (open ? opened.add(item.id) : opened.delete(item.id))
            }
            class="group/item"
          >
            <summary
              class={[
                "flex min-h-11 w-fit cursor-pointer list-none items-center gap-1 text-sm text-muted-foreground",
                "[&::-webkit-details-marker]:hidden",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
              ]}
            >
              <Icon
                path={mdiChevronRight}
                size={20}
                class="motion-safe:transition-transform group-open/item:rotate-90"
              />
              <span
                >Details<span class="sr-only">{` of ${item.title}`}</span></span
              >
            </summary>
            {@render more(item, 1)}
          </details>
        {:else}
          {@render more(item, 1)}
        {/if}
      </div>
    </li>
  {/each}
</ol>

{#snippet title(item: OutlineItem, depth: number)}
  {#if tickable}
    <Checkbox
      label={item.title}
      bind:checked={() => !!ticked?.[item.id], (value) => tick(item.id, value)}
      class={[depth === 1 ? "font-semibold" : "font-medium", "text-foreground"]}
    />
  {:else}
    <span
      class={[depth === 1 ? "font-semibold" : "font-medium", "text-foreground"]}
      >{item.title}</span
    >
  {/if}
{/snippet}

<!-- What is under a title: its body, resources and teacher note (in the full
     variant), then the items under it, down to the third level. -->
{#snippet more(item: OutlineItem, depth: number)}
  {@const resources = resourcesOf(item)}
  {#if full && has(item.body)}
    <p class={["whitespace-pre-line", tickable ? "pb-2 pl-8" : "mt-1"]}>
      {item.body}
    </p>
  {/if}
  {#if full && resources.length > 0}
    <!-- Each link is a 44px target. -->
    <!-- svelte-ignore a11y_no_redundant_roles -->
    <ul
      role="list"
      class={["flex min-w-0 flex-wrap gap-x-4 text-sm", tickable && "pl-8"]}
    >
      {#each resources as resource, i (i)}
        <li class="flex min-h-11 min-w-0 items-center wrap-anywhere">
          {#if isTrustedUrl(resource.url)}
            <Link
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              class="flex min-h-11 min-w-11 items-center"
              ><span
                >{resource.title}<span class="sr-only">
                  (opens in a new tab)</span
                ></span
              ></Link
            >
          {:else}
            {resource.title}
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
  {#if full}
    <TeacherNote
      note={item.teacherNote}
      class={["my-2", tickable ? "ml-8" : "mt-2"]}
    />
  {/if}
  {#if depth < 3 && (item.items ?? []).length > 0}
    <!-- svelte-ignore a11y_no_redundant_roles -->
    <ul
      role="list"
      class={[tickable ? "pl-8" : "mt-2 list-disc pl-5", "min-w-0 space-y-1"]}
    >
      {#each item.items ?? [] as child (child.id)}
        <li>
          {@render title(child, depth + 1)}
          {@render more(child, depth + 1)}
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}
