<script lang="ts">
const format = (x: string) => x;
const trim = (x: string) => x;
const read = (x: string) => x;

const clean = (text: string) => {
  return format(trim(read(text)));
};
</script>

<p>Hello</p>
