<!-- One copy of the demo. The page draws several, so each gives its tasks ids
     of its own. -->
<script lang="ts">
  import {
    Button,
    Fieldset,
    Link,
    Radio,
    TaskRows,
    type TaskArea,
  } from "../../lib/index.ts";

  // Whether it has the app's controls and count, or is read-only.
  let { graded = false }: { graded?: boolean } = $props();

  const uid = $props.id();
  const id = (number: string) => `${uid}-task-${number}`;

  const marks = ["1", "2", "3"];
  const chosen: Record<string, string> = $state({});
  let list: TaskRows | undefined = $state();

  const areas: TaskArea[] = $derived([
    {
      number: "1",
      name: "Reading a circuit",
      count: graded ? `${Object.keys(chosen).length} of 3 marked` : undefined,
      rows: [
        {
          kind: "task",
          id: id("1.1"),
          number: "1.1",
          name: "Name each part",
          knowledge: "The symbol for each part, and what the part is for.",
          skill:
            "Point to each part on a diagram, then find the same part on the bench.",
          citations: [
            {
              source: "Workshop manual",
              text: "Chapter 2",
              url: "https://example.com/manual",
            },
            {
              source: "Symbols and what they stand for, third edition",
              text: "Appendix B",
              url: "https://example.com/symbols",
            },
            { text: "The wall chart" },
          ],
          teacherNotes:
            "Start with the battery.\nMost pairs mix up the two switches.",
        },
        {
          kind: "heading",
          id: id("1.2"),
          number: "1.2",
          name: "Following the current",
        },
        {
          kind: "task",
          id: id("1.2.1"),
          number: "1.2.1",
          name: "Trace the current around a loop",
          skill: "Draw an arrow on every wire the current passes through.",
        },
        {
          kind: "task",
          id: id("1.2.2"),
          number: "1.2.2",
          name: "Say what a second loop changes",
          optional: true,
          knowledge: "Why each loop has the battery's full voltage.",
        },
      ],
    },
    {
      number: "2",
      name: "Building a circuit and finding what is wrong with it",
      rows: [
        {
          kind: "task",
          id: id("2.1"),
          number: "2.1",
          name: "Wire a lamp",
          citations: [{ text: "3-7", url: "https://example.com/lamp" }],
        },
        {
          kind: "task",
          id: id("2.2"),
          number: "2.2",
          name: "Find a break",
          optional: true,
        },
      ],
    },
  ]);
</script>

<div class="mb-4 flex flex-wrap items-center gap-4">
  <Link href="#{id('2.2')}">Find a break</Link>
  <Button
    variant="secondary"
    size="sm"
    onclick={() => list?.scrollToTask(id("2.1"))}
  >
    Scroll to 2.1
  </Button>
</div>

{#if graded}
  <form>
    <TaskRows bind:this={list} {areas} level={3}>
      {#snippet children(task)}
        <Fieldset legend="Mark" aria-label="Mark, {task.name}">
          <div class="flex flex-wrap gap-x-4">
            {#each marks as mark (mark)}
              <Radio
                label={mark}
                name={task.id}
                value={mark}
                bind:group={chosen[task.id]}
              />
            {/each}
          </div>
        </Fieldset>
      {/snippet}
    </TaskRows>
  </form>
{:else}
  <TaskRows bind:this={list} {areas} level={3} />
{/if}
