<script lang="ts">
  import { Chip, CHIP_VARIANTS } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";
</script>

<Schemes>
  <div class="space-y-4">
    <ul class="flex flex-wrap items-center gap-2">
      {#each CHIP_VARIANTS as variant (variant)}
        <li><Chip {variant}>{variant}</Chip></li>
      {/each}
    </ul>
    <p class="flex flex-wrap items-center gap-2 rounded-md bg-card p-3 text-sm">
      Jordan Sample
      <Chip variant="indigo"
        >JS<span class="sr-only"> (operating initials)</span></Chip
      >
      <Chip>C1</Chip>
      <Chip variant="amber">ATM</Chip>
    </p>
  </div>
</Schemes>
