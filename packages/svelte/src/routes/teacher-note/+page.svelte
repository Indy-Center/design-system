<script lang="ts">
  import { TeacherNote } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  const note =
    "Let them finish the sketch first.\nAsk what they would check next.";
</script>

<Schemes>
  <div class="space-y-4">
    <p>What students see: draw the circuit and label each part.</p>
    <TeacherNote {note} />
    <p>A short note, on one line.</p>
    <TeacherNote note="Most pairs need a second pass." />
    <p>A long note, which wraps at phone width and keeps its own breaks.</p>
    <TeacherNote
      note={"Start by asking what each part is for, and only then let them name it. Pairs that finish early can swap sketches and mark each other's, which usually turns up a missing return path.\n\nIf a pair is stuck, point at the battery and ask where the current goes next."}
    />
    <p>An empty note draws nothing (the next line is one):</p>
    <TeacherNote note="" />
    <p>The end of the page.</p>
  </div>
</Schemes>
