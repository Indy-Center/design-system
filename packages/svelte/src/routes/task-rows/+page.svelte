<script lang="ts">
  import Schemes from "../../playground/Schemes.svelte";
  import Specimen from "./Specimen.svelte";
</script>

<!-- With an app's controls. -->
<Schemes>
  <Specimen graded />
</Schemes>

<!-- Read-only, and as wide as the page. -->
<div class="mt-8 text-foreground-soft">
  <Specimen />
</div>
