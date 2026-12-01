<script lang="ts">
  import type { ComponentProps } from "svelte";
  import Citation from "./Citation.svelte";

  let props: ComponentProps<typeof Citation> = $props();
</script>

<p>Hold departures behind a heavy, per <Citation {...props} />.</p>
