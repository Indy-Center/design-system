<script lang="ts">
  import { Steps, type Step } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  const steps: Step[] = [
    { label: "Joined the waitlist", state: "done", date: "18 October 2026" },
    {
      label: "VATUSA Academy course passed",
      state: "done",
      date: "19 October 2026",
    },
    {
      label: "Training",
      state: "current",
      detail: "Teacher: Jo Bloggs (1234567)",
    },
    { label: "Rating exam", state: "upcoming" },
    { label: "Certification", state: "upcoming" },
  ];

  // Every state, with the words a reader says (never shown) and a link.
  const history: Step[] = [
    {
      label: "Application received",
      state: "done",
      date: "3 March 2026",
      link: { href: "/applications/41", text: "Read the application" },
    },
    {
      label: "Safety quiz",
      state: "unmet",
      said: "not passed",
      date: "10 March 2026",
      detail: "Scored 60%; 80% is needed.",
    },
    {
      label: "Safety quiz, second try",
      state: "skipped",
      said: "credited",
      date: "17 March 2026",
    },
    {
      label: "Orientation flight",
      state: "cancelled",
      date: "20 March 2026",
      detail: "Booked in error.",
    },
    {
      label: "Moved from another club",
      state: "note",
      said: "already passed",
      date: "21 March 2026",
    },
    { label: "Checkout flight", state: "current" },
    { label: "Solo", state: "upcoming" },
  ];
</script>

<Schemes>
  <div class="space-y-8">
    <Steps {steps} aria-label="Your training request" />
    <Steps steps={history} aria-label="A flying club membership" />
  </div>
</Schemes>

<p class="mt-8 mb-3 text-sm font-semibold text-foreground">
  In a narrow column, where a date with no room goes under its label
</p>
<Schemes>
  <div class="max-w-64">
    <Steps steps={history} aria-label="A flying club membership, narrow" />
  </div>
</Schemes>
