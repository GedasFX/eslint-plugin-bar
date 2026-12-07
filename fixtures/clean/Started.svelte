<script lang="ts">
  let count = $state(0);
  const started = new Date();
  const label = started.toISOString();
</script>

<p>{count} since {label}</p>
