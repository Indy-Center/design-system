<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  type Props = HTMLAttributes<HTMLDListElement> & {
    /** The rows: a `<div>` around each `<dt>` and its `<dd>`. */
    children: Snippet;
    /**
     * How wide the terms are once values sit beside them: `"third"` of the
     * list (the default), or `"fit"`, as wide as the longest term.
     */
    terms?: "third" | "fit";
  };

  let {
    children,
    terms = "third",
    class: className,
    ...rest
  }: Props = $props();
</script>

<!-- Each row stacks until the list itself is 24rem wide, then puts the
     value beside its term; a container query, so a list in a narrow
     column stacks too. Written on the rows from here, so the caller's
     plain <div>, <dt> and <dd> take it.

     "fit": the list is always a two-column grid whose term column is as
     wide as the longest term (up to 40%, then it wraps). A row spans both
     columns: a block, stacking, while narrow; a subgrid from 24rem, so
     every value starts at one line. The container query can't change the
     list itself, only what is inside it, hence the grid on the <dl> at
     every width. -->
<dl
  {...rest}
  class={[
    "@container divide-y divide-border text-sm",
    terms === "fit"
      ? "grid grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-4 [&>div]:col-span-full [&>div]:py-3 @sm:[&>div]:grid @sm:[&>div]:grid-cols-subgrid @sm:[&>div]:gap-y-1"
      : "[&>div]:py-3 @sm:[&>div]:grid @sm:[&>div]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @sm:[&>div]:gap-x-4 @sm:[&>div]:gap-y-1",
    "[&_dt]:font-medium [&_dt]:text-muted-foreground",
    "[&_dd]:mt-1 @sm:[&_dd]:col-start-2 @sm:[&_dd]:mt-0 [&_dd]:text-foreground",
    className,
  ]}
>
  {@render children()}
</dl>
