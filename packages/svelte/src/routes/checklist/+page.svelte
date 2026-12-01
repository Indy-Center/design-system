<script lang="ts">
  import { Card, Checklist, Link } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  type Item = {
    id: string;
    label: string;
    note?: string;
    href?: string;
    items?: Item[];
  };
  const items: Item[] = [
    {
      id: "brief",
      label: "Brief the team, and whoever is covering for them",
      note: "Ten minutes before the start.",
      href: "#routes",
      items: [
        {
          id: "routes",
          label: "Share the routes",
          items: [
            { id: "map", label: "Post the map" },
            { id: "changes", label: "Say what changed", note: "If anything." },
          ],
        },
        { id: "breaks", label: "Agree the breaks" },
      ],
    },
    {
      id: "open",
      label: "Open the positions",
      items: [{ id: "atis", label: "Set the ATIS" }],
    },
    { id: "thanks", label: "Thank everyone" },
  ];
  const flat = [
    { id: "a", label: "Logged out of every position" },
    { id: "b", label: "Handed over the open requests" },
  ];

  let shared: Record<string, boolean> = $state({ open: true });
  const caption = "mb-3 text-sm font-semibold text-foreground";
</script>

{#snippet more(item: Item)}
  {#if item.note}
    <p>
      {item.note}
      {#if item.href}<Link href={item.href}>Read the brief</Link>{/if}
    </p>
  {/if}
{/snippet}

<p class={caption}>Nested, with the app's notes under some items</p>
<Schemes>
  <Card>
    <Checklist {items} bind:checked={shared} aria-label="Event day">
      {#snippet children(item)}{@render more(item)}{/snippet}
    </Checklist>
  </Card>
</Schemes>

<p class={[caption, "mt-8"]}>Numbered, folding what is ticked</p>
<Schemes>
  <Card>
    <Checklist
      {items}
      bind:checked={shared}
      numbered
      foldChecked
      aria-label="Event day, folding"
    >
      {#snippet children(item)}{@render more(item)}{/snippet}
    </Checklist>
  </Card>
</Schemes>

<p class={[caption, "mt-8"]}>Flat</p>
<Schemes>
  <Card>
    <Checklist items={flat} aria-label="Handover" />
  </Card>
</Schemes>
