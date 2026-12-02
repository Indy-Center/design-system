<script lang="ts">
  // The footer is a full-width band and the same in both schemes, so it is
  // shown full width on a light page and on a dark page, rather than in the
  // three narrow columns of <Schemes>. Its links are the shared default.
  import { Footer } from "../../lib/index.ts";

  const label =
    "mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase";
</script>

<div class="grid gap-4">
  <section class="rounded-lg border border-border bg-background p-4">
    <h2 class={label}>Light page</h2>
    <Footer />
  </section>

  <section
    data-theme="dark"
    class="rounded-lg border border-border bg-background p-4"
  >
    <h2 class={label}>Dark page</h2>
    <Footer label="Indy Center" />
  </section>
</div>
