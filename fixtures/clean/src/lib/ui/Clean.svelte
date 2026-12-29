<script lang="ts">
  import { SvelteSet } from "svelte/reactivity";
  import type { Thing } from "../../../thing.ts";

  type Props = {
    thing: Thing;
    label?: string;
  };

  let { thing, label = "Add" }: Props = $props();

  let count = $state(0);
  const seen = new SvelteSet<string>();

  const bump = () => {
    count++;
    seen.add(thing.name);
  };
</script>

<button class="tab" aria-label={label} onclick={bump}>+</button>
<button class="tab" onclick={() => (count = 0)}>Reset</button>
<p>{count} items from {thing.name}</p>

<style>
  .tab {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-lg);
    background: var(--color-paper);
    color: var(--color-ink);
    font-size: var(--text-sm);
    margin: 0;
    border-color: transparent;
  }
</style>
