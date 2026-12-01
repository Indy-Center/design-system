<!-- TaskRows below a screenful of space, with each way to go to a task: a
     plain link, a link a router follows by itself (as SvelteKit does when
     the address is already the link's), scrollToTask, and a link to a task
     on another page. -->
<script lang="ts">
  import TaskRows, { type TaskArea } from "./TaskRows.svelte";

  let { areas }: { areas: TaskArea[] } = $props();
  let list: TaskRows;

  function route(event: MouseEvent) {
    event.preventDefault();
    document.getElementById("task-2.1")!.scrollIntoView();
  }
</script>

<a href="#task-2.1">Link</a>
<a href="#task-2.1" onclick={route}>Routed link</a>
<button type="button" onclick={() => list.scrollToTask("task-2.1")}>
  Call scrollToTask
</button>
<a href="/elsewhere#task-2.1" onclick={(event) => event.preventDefault()}>
  Elsewhere
</a>
<div style="height: 150vh"></div>
<TaskRows bind:this={list} {areas} level={3} />
