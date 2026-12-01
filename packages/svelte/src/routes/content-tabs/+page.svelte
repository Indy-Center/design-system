<script lang="ts">
  import { mdiAlert } from "@mdi/js";
  import {
    Button,
    Card,
    Checkbox,
    ContentTabs,
    Heading,
    Icon,
    Text,
  } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  const airports = Array.from({ length: 30 }, (_, i) => `Airport ${i + 1}`);
  const routes = Array.from({ length: 40 }, (_, i) => `Route ${i + 1}`);

  // Under the site's own header, 64px.
  const schemes = $state([
    { name: "Light", theme: undefined, selected: "airports", bar: 0 },
    { name: "Dark", theme: "dark", selected: "airports", bar: 0 },
  ]);
</script>

{#snippet rows(names: string[])}
  <ol class="divide-y divide-border px-4">
    {#each names as name (name)}<li class="py-4">{name}</li>{/each}
  </ol>
{/snippet}
{#snippet airportList()}{@render rows(airports)}{/snippet}
{#snippet routeList()}{@render rows(routes)}{/snippet}
{#snippet staff()}
  <div class="p-4">
    <Text>A short panel. A tick here is kept while another tab is shown.</Text>
    <Checkbox class="mt-2" label="Briefed" />
  </div>
{/snippet}
{#snippet weather()}
  <Text class="p-4">Clear, with a light wind from the west.</Text>
{/snippet}
{#snippet short()}
  <Text class="p-4">Reported by the tower, at the top of each hour.</Text>
{/snippet}
{#snippet warning()}
  <Icon path={mdiAlert} label="Staff needed" size={16} />
{/snippet}

<p class="mb-4">
  On a page that scrolls, full width in each scheme. The tabs stick under the
  bar. Scroll down one tab, choose another, scroll that, and go back: each keeps
  its place.
</p>

<div class="space-y-6">
  {#each schemes as scheme (scheme.name)}
    <section
      data-theme={scheme.theme}
      class="rounded-lg border border-border bg-background text-foreground-soft"
    >
      <!-- Below the site's header and, over the page, its sidebar. -->
      <div
        class="sticky top-16 z-20 flex flex-wrap items-center gap-2 rounded-t-lg border-b border-border bg-card px-4 py-2"
        bind:offsetHeight={scheme.bar}
      >
        <Heading level={3} look={4} class="flex-1"
          >Fly-in <span class="text-muted-foreground">({scheme.name})</span
          ></Heading
        >
        <Text size="small">Chosen: {scheme.selected}</Text>
        <Button
          variant="secondary"
          size="sm"
          onclick={() => (scheme.selected = "staff")}>Show staff</Button
        >
      </div>
      <ContentTabs
        label="Fly-in ({scheme.name.toLowerCase()})"
        items={[
          { id: "airports", label: "Airports", content: airportList },
          {
            id: "routes",
            label: "Preferred routes",
            content: routeList,
            count: routes.length,
          },
          { id: "staff", label: "Staff", content: staff, mark: warning },
          { id: "weather", label: "Weather", content: weather },
        ]}
        bind:selected={scheme.selected}
        stickyTop="calc(4rem + {scheme.bar}px)"
      />
    </section>
  {/each}
</div>

<p class="mt-12 mb-4">
  In a pane that scrolls by itself, where choosing a tab leaves the page alone;
  and in a narrow one, where the row scrolls sideways to the chosen tab.
</p>

<Schemes>
  <div class="space-y-6">
    <Card flush class="max-h-72 overflow-y-auto">
      <ContentTabs
        label="Fly-in pane"
        items={[
          {
            id: "airports",
            label: "Airports",
            content: airportList,
            count: airports.length,
          },
          { id: "weather", label: "Weather", content: weather },
        ]}
      />
    </Card>
    <Card flush class="max-w-60">
      <ContentTabs
        label="Reports"
        selected="pireps"
        items={[
          { id: "metar", label: "METAR", content: short },
          { id: "taf", label: "Forecast", content: weather },
          { id: "pireps", label: "Pilot reports", content: short, count: 3 },
        ]}
      />
    </Card>
  </div>
</Schemes>
