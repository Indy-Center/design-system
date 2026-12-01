<script lang="ts">
  // A fly-in's page: content above the tabs, the tabs, and a button that
  // chooses one. `inPane` puts the tabs in a pane that scrolls by itself;
  // `panelHeight` makes each panel that tall.
  import ContentTabs from "./ContentTabs.svelte";

  type Props = {
    /** The chosen tab's id. */
    selected?: string;
    /** The panels' height, in pixels. */
    panelHeight?: number;
    /** The height of the content above the tabs, in pixels. */
    above?: number;
    stickyTop?: number | string;
    inPane?: boolean;
    /** Leave out the first tab. */
    short?: boolean;
    /** Passed to the tabs' box. */
    id?: string;
    class?: string;
  };

  let {
    selected,
    panelHeight,
    above = 0,
    inPane = false,
    short = false,
    ...rest
  }: Props = $props();

  // svelte-ignore state_referenced_locally
  let chosen = $state(selected);

  const items = $derived([
    ...(short
      ? []
      : [{ id: "airports", label: "Airports", content: airports }]),
    { id: "routes", label: "Preferred routes", content: routes, count: 12 },
    { id: "staff", label: "Staff", content: staff, mark },
  ]);
</script>

{#snippet airports()}
  <label>Airport <input /></label>
  <div style:height="{panelHeight}px">Anderson and Bloomington</div>
{/snippet}
{#snippet routes()}
  <div style:height="{panelHeight}px">Twelve routes</div>
{/snippet}
{#snippet staff()}
  <div style:height="20px">Two controllers</div>
{/snippet}
{#snippet mark()}<svg role="img" aria-label="Full" width="16" height="16"
  ></svg>{/snippet}

<p data-testid="chosen">{chosen}</p>
<button type="button" onclick={() => (chosen = "staff")}>Show staff</button>
<div style:height="{above}px"></div>

<div style={inPane ? "height: 200px; overflow-y: auto" : undefined}>
  <ContentTabs label="Fly-in" {items} bind:selected={chosen} {...rest} />
</div>
