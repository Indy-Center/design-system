<!-- One copy of the demo. The page draws several, so each gives its items ids
     of its own. -->
<script lang="ts">
  import { LessonOutline, type OutlineItem } from "../../lib/index.ts";

  let {
    variant = "full",
    ticks = false,
    notes = true,
  }: {
    variant?: "full" | "titles";
    // Whether the app holds ticks.
    ticks?: boolean;
    // Whether the reader may see teacher notes.
    notes?: boolean;
  } = $props();

  const uid = $props.id();

  const items: OutlineItem[] = $derived([
    {
      id: `${uid}-1`,
      title: "Warm up with the starter",
      body: "Feed the starter the night before.\nSmell it: it should be sweet, not sharp.",
      resources: [
        { title: "Feeding schedule", url: "https://example.com/schedule" },
        {
          title: "Starter troubleshooting",
          url: "https://example.com/starter",
        },
      ],
      teacherNote: notes
        ? "Bring a spare jar.\nSome students will have none."
        : null,
      items: [
        {
          id: `${uid}-1-1`,
          title: "Weigh the flour",
          body: "500 g, to the gram.",
          teacherNote: notes ? "Check the scale reads zero first." : null,
          items: [
            { id: `${uid}-1-1-1`, title: "Use the bread flour" },
            {
              id: `${uid}-1-1-2`,
              title: "Keep a little back for dusting",
              body: "About a handful.",
            },
          ],
        },
        { id: `${uid}-1-2`, title: "Mix with warm water" },
      ],
    },
    {
      id: `${uid}-2`,
      title: "Shape the loaf",
      body: "Fold the dough over itself four times.",
      items: [{ id: `${uid}-2-1`, title: "Rest it for ten minutes" }],
    },
    {
      id: `${uid}-3`,
      title: "Bake and cool",
      resources: [
        { title: "Oven temperatures", url: "https://example.com/oven" },
      ],
    },
  ]);

  let ticked: Record<string, boolean> = $state({});
</script>

{#if ticks}
  <LessonOutline {items} {variant} bind:ticked />
{:else}
  <LessonOutline {items} {variant} />
{/if}
