<script lang="ts" module>
  /** A chip's colours. */
  export const CHIP_VARIANTS = [
    "muted",
    "info",
    "warning",
    "indigo",
    "amber",
    "rose",
    "slate",
    "emerald",
  ] as const;

  /** A chip's colour: a role (`muted`, `info`, `warning`) or a Tailwind hue. */
  export type ChipVariant = (typeof CHIP_VARIANTS)[number];
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";
  import DecorativeIcon from "../decorativeIcon/DecorativeIcon.svelte";

  type Props = HTMLAttributes<HTMLSpanElement> & {
    /** The chip's colour. `muted` by default. */
    variant?: ChipVariant;
    /** An icon before the code, such as `<Icon path={mdiStar} />`. Hidden from screen readers. */
    icon?: Snippet;
    /** The short code: "S3", "ATM". */
    children: Snippet;
  };

  let {
    variant = "muted",
    icon,
    children,
    class: className,
    ...rest
  }: Props = $props();

  const fills: Record<ChipVariant, string> = {
    muted: "bg-muted text-foreground",
    // Tints of roles, so they follow the scheme. Text in the role would
    // fall short of 4.5:1 on its tint in light.
    info: "bg-info/20 text-foreground",
    warning: "bg-warning/20 text-foreground",
    // Hues the roles don't have: solid, and dark enough for white text on
    // any surface.
    indigo: "bg-indigo-600 text-white",
    amber: "bg-amber-700 text-white",
    rose: "bg-rose-700 text-white",
    slate: "bg-slate-600 text-white",
    emerald: "bg-emerald-700 text-white",
  };
</script>

<span
  {...rest}
  class={[
    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold",
    fills[variant],
    className,
  ]}><DecorativeIcon {icon} />{@render children()}</span
>
