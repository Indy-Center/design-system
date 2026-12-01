<script lang="ts">
  // A checklist whose items have a note and a link under them, as a page
  // writes them, for Checklist's tests. An item with no note draws nothing.
  import Link from "../Link/Link.svelte";
  import Checklist from "./Checklist.svelte";

  type Item = { id: string; label: string; note?: string; items?: Item[] };
  type Props = {
    /** The items. */
    items: Item[];
    /** Which are ticked. */
    checked?: Record<string, boolean>;
    /** The Checklist's `foldChecked`. */
    foldChecked?: boolean;
  };

  let { items, checked = $bindable({}), foldChecked }: Props = $props();
</script>

<Checklist {items} bind:checked {foldChecked} aria-label="Event day">
  {#snippet children(item)}
    {#if item.note}
      <p>{item.note} <Link href="/more">More on {item.label}</Link></p>
    {/if}
  {/snippet}
</Checklist>
<output>{JSON.stringify(checked)}</output>
