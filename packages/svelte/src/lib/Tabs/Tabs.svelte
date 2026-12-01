<script lang="ts" module>
  /** One tab: a link to a section's page. */
  export type Tab = { href: string; label: string };
</script>

<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { tabClasses, tabRowClasses } from "../tabClasses/tabClasses.js";

  type Props = HTMLAttributes<HTMLElement> & {
    /** What the tabs move between, for screen readers: "Admin", "Course". */
    label: string;
    /** The tabs, in order. */
    items: Tab[];
    /** The `href` of the tab for the page being shown. None if left out. */
    current?: string;
  };

  let { label, items, current, class: className, ...rest }: Props = $props();
</script>

<!-- Sized by its container, not its tabs, so a grid or flex parent doesn't
     grow past a phone's width to fit them. -->
<nav aria-label={label} {...rest} class={["[contain:inline-size]", className]}>
  <!-- Scrolls sideways when the tabs are wider than a phone. -->
  <ul class={tabRowClasses}>
    {#each items as tab}
      {@const isCurrent = tab.href === current}
      <li class="shrink-0">
        <a
          href={tab.href}
          aria-current={isCurrent ? "page" : undefined}
          class={tabClasses(isCurrent)}>{tab.label}</a
        >
      </li>
    {/each}
  </ul>
</nav>
