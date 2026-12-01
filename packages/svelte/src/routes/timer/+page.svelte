<script lang="ts">
  import { Timer } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  // Started a while ago, so each shows its place; they move on at each
  // minute turn.
  const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
  const cases = [
    { name: "Before the planned time", started: ago(42), planned: 90 },
    { name: "At the planned time", started: ago(90), planned: 90 },
    { name: "Past the planned time", started: ago(102), planned: 90 },
    { name: "No planned time", started: ago(42), planned: undefined },
  ];
</script>

<p class="mb-4">
  Wide screens draw a bar; phones draw the words alone. Narrow this window to
  see both.
</p>

<Schemes>
  <div class="space-y-5">
    {#each cases as { name, started, planned } (name)}
      <div>
        <p class="mb-1 text-sm text-muted-foreground">{name}</p>
        <Timer label="Briefing" {started} {planned} />
      </div>
    {/each}
    <div class="max-w-60">
      <p class="mb-1 text-sm text-muted-foreground">
        Past the planned time, in a narrow column
      </p>
      <Timer label="Briefing" started={ago(102)} planned={90} />
    </div>
  </div>
</Schemes>
