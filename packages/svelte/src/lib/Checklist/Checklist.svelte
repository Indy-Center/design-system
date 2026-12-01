<script lang="ts" module>
  /** An item of a checklist, with the items under it, to any depth. */
  export type ChecklistItem = {
    /** The item's id, unique in the checklist: its tick is kept by it. */
    id: string;
    /** The item's words, beside its box. */
    label: string;
    /** The items under it, each with a tick of its own. */
    items?: readonly ChecklistItem[] | null;
  };
</script>

<script lang="ts" generics="T extends ChecklistItem">
  import { mdiChevronRight } from "@mdi/js";
  import { untrack, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import { SvelteSet } from "svelte/reactivity";
  import Checkbox from "../Checkbox/Checkbox.svelte";
  import Icon from "../Icon/Icon.svelte";

  type Props = Omit<HTMLAttributes<HTMLElement>, "children"> & {
    /** The top-level items, first to last. */
    items: readonly T[];
    /** Which items are ticked, by id, bindable. The app keeps and saves it. */
    checked?: Record<string, boolean>;
    /** Numbers the top-level items. */
    numbered?: boolean;
    /** Folds what is under a top-level item while it's ticked. */
    foldChecked?: boolean;
    /** More under an item's label, given the item. */
    children?: Snippet<[T]>;
  };

  let {
    items,
    checked = $bindable({}),
    numbered = false,
    foldChecked = false,
    children,
    class: className,
    ...rest
  }: Props = $props();

  // The ticked items the reader has opened again, by id. Ticking an item
  // folds it and unticking forgets this, whoever changed the tick (the box,
  // or the app through `checked`).
  const opened = new SvelteSet<string>();
  // What is under each top-level item, and which were ticked a moment ago.
  const bodies: Record<string, HTMLElement | null> = $state({});
  let ticked = new Set<string>();

  $effect.pre(() => {
    const now = new Set(
      Object.keys(checked).filter((id) => checked[id] === true),
    );
    untrack(() => {
      for (const id of [...opened]) if (!now.has(id)) opened.delete(id);
      // An item the app ticks isn't folded over where the reader is.
      for (const id of now)
        if (!ticked.has(id) && bodies[id]?.contains(document.activeElement))
          opened.add(id);
      ticked = now;
    });
  });

  const isChecked = (item: ChecklistItem) => checked[item.id] === true;
  const has = (item: ChecklistItem) =>
    Boolean(children) || (item.items ?? []).length > 0;
</script>

<svelte:element
  this={numbered ? "ol" : "ul"}
  role="list"
  {...rest}
  class={["text-foreground-soft", className]}
>
  {#each items as item, index (item.id)}
    <li class={[numbered && "grid grid-cols-[1.5rem_minmax(0,1fr)] gap-x-3"]}>
      {#if numbered}
        <span
          class="py-2.5 text-right font-mono text-sm leading-6 text-muted-foreground"
          >{index + 1}</span
        >
      {/if}
      <div class="min-w-0">
        {@render box(item, "font-semibold")}
        {#if foldChecked && has(item)}
          <!-- Always this <details>, its line shown only while it can fold,
               so ticking doesn't rebuild what is inside. Nothing is drawn
               for an item whose `children` drew nothing. -->
          <details
            bind:open={
              () => !isChecked(item) || opened.has(item.id),
              (open) => {
                if (!isChecked(item)) return;
                if (open) opened.add(item.id);
                else opened.delete(item.id);
              }
            }
            class="group/item has-[>div>div:empty:only-child]:hidden"
          >
            <summary
              class={[
                "min-h-11 w-fit cursor-pointer list-none items-center gap-1 pl-8 text-sm text-muted-foreground",
                isChecked(item) ? "flex" : "hidden",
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
                >Details<span class="sr-only">{` of ${item.label}`}</span></span
              >
            </summary>
            <div bind:this={bodies[item.id]}>{@render under(item)}</div>
          </details>
        {:else}
          {@render under(item)}
        {/if}
      </div>
    </li>
  {/each}
</svelte:element>

<!-- The box and its label, the box level with the label's first line. -->
{#snippet box(item: ChecklistItem, weight: string)}
  <Checkbox
    label={item.label}
    bind:checked={
      () => isChecked(item),
      (value) => (checked = { ...checked, [item.id]: value })
    }
    class={[
      weight,
      "[&_input]:mt-0.5 [&_label]:items-start [&_label]:py-2.5 [&_label]:text-foreground",
    ]}
  />
{/snippet}

<!-- What is under a label, in line with it: the app's content, then the
     items under it. Nested items are T's too, as the app's own type says. -->
{#snippet under(item: ChecklistItem)}
  {#if children}
    <div class="pb-2 pl-8 empty:hidden">{@render children(item as T)}</div>
  {/if}
  {#if item.items?.length}
    <!-- Preflight takes the list style off, and Safari then stops calling it
         a list, so the role is said again. -->
    <!-- svelte-ignore a11y_no_redundant_roles -->
    <ul role="list" class="pl-8">
      {#each item.items as child (child.id)}
        <li>
          {@render box(child, "font-medium")}
          {@render under(child)}
        </li>
      {/each}
    </ul>
  {/if}
{/snippet}
