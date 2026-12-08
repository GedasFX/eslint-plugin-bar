<script lang="ts">
  let seen = $state(new Set<string>());
  let when = $state(new Date());
  let kept = $state.raw(new Map<string, number>());
</script>

<p>{seen.size}{when.getTime()}{kept.size}</p>
