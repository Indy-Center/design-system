<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  type Props = HTMLAttributes<HTMLDivElement> & {
    /** The note's plain text; line breaks are kept. Nothing is drawn when it is empty. */
    note?: string | null;
  };

  let { note, class: className, ...rest }: Props = $props();

  const id = $props.id();
</script>

{#if note?.trim()}
  <div
    role="note"
    aria-labelledby="{id}-label"
    {...rest}
    class={[
      "rounded-sm border-l-4 border-warning bg-warning/10 px-4 py-3 text-sm",
      className,
    ]}
  >
    <span
      id="{id}-label"
      class="block text-xs font-bold tracking-wide text-muted-foreground uppercase"
      >Teacher note</span
    >
    <p class="mt-1 whitespace-pre-line text-foreground-soft">{note}</p>
  </div>
{/if}
