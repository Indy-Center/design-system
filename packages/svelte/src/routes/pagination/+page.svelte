<script lang="ts">
  import { untrack } from "svelte";
  import { Pagination } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  let few = $state(1);
  let many = $state(10);

  // A list kept at its tallest page's height, as Pagination.md shows:
  // seven rows on three pages, the last with one.
  const rows = Array.from({ length: 7 }, (_, i) => `Session ${i + 1}`);
  const perPage = 3;
  let listPage = $state(1);
  const shown = $derived(
    rows.slice((listPage - 1) * perPage, listPage * perPage),
  );
  let height = $state(0);
  let width = $state(0);
  let tallest = $state(0);
  $effect(() => {
    if (height > tallest) tallest = height;
  });
  $effect(() => {
    void width;
    tallest = untrack(() => height);
  });
</script>

<Schemes>
  <p class="mb-2">Page {few} of 4</p>
  <Pagination bind:page={few} pageCount={4} label="Short list pages" />
  <p class="mt-6 mb-2">Page {many} of 120</p>
  <Pagination bind:page={many} pageCount={120} label="Long list pages" />
</Schemes>

<!-- The last page has one row; the pagination below stays where it was. -->
<section
  class="mt-4 rounded-lg border border-border bg-card p-4"
  aria-label="A list kept still"
>
  <div
    style:min-height={tallest ? `${tallest}px` : undefined}
    data-testid="kept"
  >
    <ul
      bind:clientHeight={height}
      bind:clientWidth={width}
      class="divide-y divide-border"
    >
      {#each shown as row (row)}
        <li class="py-3">{row}</li>
      {/each}
    </ul>
  </div>
  <Pagination
    bind:page={listPage}
    pageCount={Math.ceil(rows.length / perPage)}
    label="Session pages"
    class="mt-4 justify-center"
  />
</section>
