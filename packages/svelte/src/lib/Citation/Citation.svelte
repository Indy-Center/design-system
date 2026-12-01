<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import Link from "../Link/Link.svelte";
  import { isTrustedUrl } from "../RichText/draw.js";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    /** The source's name: "JO 7110.65". */
    name: string;
    /** Its edition, written as the source writes it: "BB", "Change 3". */
    edition?: string;
    /** The place in it, as the source numbers it: "3-7-2", "Chapter 4". */
    at?: string;
    /** Where the source is read. Only a relative, `http`, `https`, `mailto` or `tel` address is linked. */
    href?: string;
  };

  // `class` and `...rest` go on the outer `<span>`.
  let { name, edition, at, href, class: className, ...rest }: Props = $props();

  const address = $derived(href && isTrustedUrl(href) ? href : undefined);
</script>

<span {...rest} class={className}
  ><cite>{name}{edition ? ` ${edition}` : ""}</cite
  >{#if at}{" "}{#if address}<Link href={address}>{at}</Link
      >{:else}{at}{/if}{/if}</span
>
