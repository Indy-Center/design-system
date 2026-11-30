<script lang="ts">
  import { Prose } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";
  import { lessonHtml } from "../../playground/lesson.ts";
  import { richHtml } from "../../playground/proseMarkup.ts";

  const label =
    "mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase";
</script>

<Schemes>
  <Prose>{@html lessonHtml}</Prose>
</Schemes>

<!-- What RichText writes beyond the lesson: underline and strike,
     alignment, a checklist, tables, links that open in a new tab. -->
<div class="mt-8">
  <Schemes>
    <Prose as="div">{@html richHtml}</Prose>
  </Schemes>
</div>

<!-- The lesson at full width, as a body among panels: max-w-none lifts the
     65 characters. On a light page and a dark one, not in <Schemes>, whose
     columns are narrower than 65 characters on a wide screen. -->
<div class="mt-8 grid grid-cols-1 gap-4">
  <section class="rounded-lg border border-border bg-background p-4">
    <h2 class={label}>Light, full width</h2>
    <Prose as="div" class="max-w-none">{@html lessonHtml}</Prose>
  </section>

  <section
    data-theme="dark"
    class="rounded-lg border border-border bg-background p-4"
  >
    <h2 class={label}>Dark, full width</h2>
    <Prose as="div" class="max-w-none">{@html lessonHtml}</Prose>
  </section>
</div>
