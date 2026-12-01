<script lang="ts">
  import Schemes from "../../playground/Schemes.svelte";
  import Specimen from "./Specimen.svelte";

  const caption = "mb-3 text-sm font-semibold text-foreground";
</script>

<p class={caption}>Numbered, with ticks and teacher notes</p>
<Schemes>
  <Specimen ticks />
</Schemes>

<p class={[caption, "mt-8"]}>Numbered, read-only, with no teacher notes</p>
<div class="text-foreground-soft">
  <Specimen notes={false} />
</div>

<p class={[caption, "mt-8"]}>Titles only, with ticks</p>
<Schemes>
  <Specimen variant="titles" ticks />
</Schemes>
