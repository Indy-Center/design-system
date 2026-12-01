<script lang="ts" module>
  /** What a credential is, which sets its chip's colour. */
  export type CredentialKind = "certification" | "endorsement" | "solo";
</script>

<script lang="ts">
  import { DEV } from "esm-env";
  import type { HTMLAttributes } from "svelte/elements";
  import AbbrTooltip from "../AbbrTooltip/AbbrTooltip.svelte";
  import Chip from "../Chip/Chip.svelte";
  import { isValid } from "../Time/format.js";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
    /** The short code, as it is issued: `"S-GC"`, `"APP-SOLO"`. */
    code: string;
    /** Its long name: `"Simple Ground Control"`. Without one, the code shows alone. */
    name?: string | null;
    /** A certification, an endorsement or a solo. Without one, the chip is `muted`. */
    kind?: CredentialKind | null;
    /** A solo's expiry: a date (`"2026-11-03"`) or an instant, read in Zulu. */
    until?: Date | string | null;
    /** Whether it is a tab stop, for places with few credentials (a profile). */
    focusable?: boolean;
  };

  let {
    code,
    name,
    kind,
    until,
    focusable = false,
    class: className,
    ...rest
  }: Props = $props();

  const CHIPS = {
    certification: "emerald",
    endorsement: "info",
    solo: "warning",
  } as const;
  const variant = $derived(kind ? CHIPS[kind] : "muted");

  const month = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  });

  // The expiry's day in Zulu, day before month as Time writes dates.
  const expiry = $derived.by(() => {
    // A null would read as 1970.
    if (until == null) return undefined;
    const at = new Date(until);
    if (!isValid(at)) return undefined;
    return {
      datetime: at.toISOString().slice(0, 10),
      text: `${at.getUTCDate()} ${month.format(at)}`,
    };
  });

  $effect(() => {
    if (DEV && until != null && !expiry)
      console.warn(`Credential: until ${JSON.stringify(until)} is no date`);
  });
</script>

<!-- The chip's gap spaces it on screen; the space is for copied text. -->
{#snippet expiryText()}{#if expiry}<span class="font-sans font-normal"
      >{" "}<span aria-hidden="true">·</span> until
      <time datetime={expiry.datetime}>{expiry.text}</time></span
    >{/if}{/snippet}

{#if name}
  <AbbrTooltip {code} {name} {focusable} class={className}>
    {#snippet frame(abbr, ring)}
      <Chip {...rest} {variant} class={ring}
        >{@render abbr()}{@render expiryText()}</Chip
      >
    {/snippet}
  </AbbrTooltip>
{:else}
  <Chip {...rest} {variant} class={className}>{code}{@render expiryText()}</Chip
  >
{/if}
