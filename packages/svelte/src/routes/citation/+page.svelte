<script lang="ts">
  import { Callout, Citation, Prose } from "../../lib/index.ts";
  import Schemes from "../../playground/Schemes.svelte";

  const order = {
    name: "JO 7110.65",
    edition: "BB",
    href: "https://www.faa.gov/air_traffic/publications/atpubs/atc_html/",
  };
  const sop = {
    name: "Indy Center SOP",
    edition: "Rev 2",
    href: "/sample-sop.pdf",
  };
</script>

<Schemes>
  <Prose as="div">
    <p>
      Hold departures behind a heavy for two minutes, per
      <Citation {...order} at="3-9-6" />, and read the local rule in
      <Citation {...sop} at="Chapter 4" />.
    </p>
    <p>
      A source with no address: <Citation
        name="Controller notes"
        at="Appendix B"
      />.
    </p>
    <Callout level="reference" class="my-5">
      <p>For more, see:</p>
      <ul>
        <li><Citation {...order} at="2-1-20" /></li>
        <li><Citation {...sop} at="Appendix B" /></li>
      </ul>
    </Callout>
  </Prose>
</Schemes>
