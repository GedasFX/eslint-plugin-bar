<script lang="ts">
  import { SvelteSet } from "svelte/reactivity";

  let count = $state(0);
  const seen = new Set<string>();
  const ok = new SvelteSet<string>();

  seen.add("a");
</script>

<p>{count}{seen.size}{ok.size}</p>
