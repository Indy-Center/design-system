<!-- Choice cards for ChoiceCard.test.ts: a radio group of certifications,
     or a checkbox group of emails, in a Fieldset. -->
<script lang="ts">
  import Fieldset from "../Fieldset/Fieldset.svelte";
  import ChoiceCard from "./ChoiceCard.svelte";

  type Props = {
    /** Which group to show. */
    type: "radio" | "checkbox";
    /** Lays the radio cards in a grid with a gap of 8px, the cards passing `not-last:mb-0`. */
    grid?: boolean;
    /** The chosen certification, bindable. */
    group?: string;
    /** Whether the events card is ticked, bindable. */
    events?: boolean;
  };

  let {
    type,
    grid = false,
    group = $bindable(),
    events = $bindable(false),
  }: Props = $props();
</script>

{#if grid}
  <Fieldset legend="Certification">
    <div class="grid gap-2">
      <ChoiceCard
        type="radio"
        label="Tower"
        name="cert"
        value="twr"
        class="not-last:mb-0"
        bind:group
      />
      <ChoiceCard
        type="radio"
        label="Approach"
        name="cert"
        value="app"
        class="not-last:mb-0"
        bind:group
      />
      <ChoiceCard
        type="radio"
        label="Center"
        name="cert"
        value="ctr"
        class="not-last:mb-0"
        bind:group
      />
    </div>
  </Fieldset>
{:else if type === "radio"}
  <Fieldset legend="Certification">
    <ChoiceCard type="radio" label="Tower" name="cert" value="twr" bind:group>
      Local control at a towered field
    </ChoiceCard>
    <ChoiceCard
      type="radio"
      label="Approach"
      name="cert"
      value="app"
      bind:group
    >
      Radar approach control
    </ChoiceCard>
    <ChoiceCard type="radio" label="None" name="cert" value="" bind:group />
  </Fieldset>
{:else}
  <Fieldset legend="Emails">
    <ChoiceCard
      type="checkbox"
      label="Events"
      name="emails"
      value="events"
      bind:checked={events}
    >
      Group flights and fly-ins
    </ChoiceCard>
    <ChoiceCard
      type="checkbox"
      label="Training"
      name="emails"
      value="training"
    />
  </Fieldset>
{/if}
