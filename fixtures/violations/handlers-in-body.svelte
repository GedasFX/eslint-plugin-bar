<script lang="ts">
  let count = $state(0);
</script>

<button
  onclick={() => {
    count++;
    count++;
  }}
>
  Go
</button>
<button
  on:click={() => {
    count++;
    count++;
  }}
>
  Old
</button>
<p>{count}</p>
