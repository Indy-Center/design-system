<script lang="ts">
  import {
    documentHeadings,
    TableOfContents,
    type ContentsHeading,
  } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";
  import { lessonPlanBody } from "../../playground/richText.ts";

  // Made-up headings: an h3 before any h2, and an h4 left out.
  const outline: ContentsHeading[] = [
    { level: 3, text: "Before you start", id: "before" },
    { level: 2, text: "Taxi", id: "taxi" },
    { level: 3, text: "Ground", id: "ground" },
    { level: 4, text: "Too deep to list", id: "deep" },
    { level: 3, text: "Ramp", id: "ramp" },
    { level: 2, text: "Departure", id: "departure" },
  ];
</script>

<Schemes>
  <TableOfContents headings={documentHeadings(lessonPlanBody)} />
</Schemes>

<h2 class="mt-8 mb-4 font-heading text-xl font-semibold text-foreground">
  Level and order
</h2>
<Schemes>
  <TableOfContents headings={outline} />
</Schemes>

<h2 class="mt-8 mb-4 font-heading text-xl font-semibold text-foreground">
  A renamed landmark
</h2>
<Schemes>
  <TableOfContents headings={outline} label="On this page" />
</Schemes>
