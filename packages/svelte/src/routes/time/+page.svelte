<script lang="ts">
  import { Time } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  // Times around now, on the hour, so the day words show.
  const hour = 3_600_000;
  const base = Math.ceil(Date.now() / hour) * hour;
  const at = (hours: number) => new Date(base + hours * hour);
  // 4 March next year, 2300Z.
  const nextYear = new Date(
    Date.UTC(new Date().getUTCFullYear() + 1, 2, 4, 23),
  );
</script>

<p class="mb-4">
  The server draws these in Zulu; they switch to this browser's zone once the
  page loads. Reload to see it.
</p>

<Schemes>
  <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
    <dt class="text-muted-foreground">Local</dt>
    <dd><Time value={at(2)} /></dd>
    <dt class="text-muted-foreground">Both</dt>
    <dd><Time value={at(2)} zone="both" /></dd>
    <dt class="text-muted-foreground">Zulu</dt>
    <dd><Time value={at(2)} zone="zulu" /></dd>
    <dt class="text-muted-foreground">Tomorrow</dt>
    <dd><Time value={at(24)} show="datetime" zone="both" /></dd>
    <dt class="text-muted-foreground">This week</dt>
    <dd><Time value={at(72)} show="datetime" /></dd>
    <dt class="text-muted-foreground">Next week</dt>
    <dd><Time value={at(7 * 24)} show="datetime" /></dd>
    <dt class="text-muted-foreground">Next year</dt>
    <dd><Time value={nextYear} show="datetime" /></dd>
    <dt class="text-muted-foreground">Event</dt>
    <dd>
      <Time value={at(2)} end={at(5)} show="datetime" zone="both" />
    </dd>
    <dt class="text-muted-foreground">Daily</dt>
    <dd><Time value="1400" show="daily" /></dd>
    <dt class="text-muted-foreground">Daily range</dt>
    <dd><Time value="1900" end="2200" show="daily" /></dd>
    <dt class="text-muted-foreground">Across midnight</dt>
    <dd><Time value="2300" end="0300" show="daily" /></dd>
    <dt class="text-muted-foreground">A day</dt>
    <dd><Time value="2026-09-28" show="date" /></dd>
    <dt class="text-muted-foreground">Days</dt>
    <dd><Time value="2026-09-28" end="2026-10-02" show="date" /></dd>
    <dt class="text-muted-foreground">An instant's day</dt>
    <dd><Time value={at(2)} show="date" /></dd>
    <dt class="text-muted-foreground">Starts</dt>
    <dd><Time value={at(2)} show="relative" /></dd>
    <dt class="text-muted-foreground">Online</dt>
    <dd><Time value={Date.now() - 83 * 60_000} show="relative" /></dd>
  </dl>
</Schemes>
