<script setup lang="ts">
const id = useId()
const props = defineProps<{ fingerprint: string }>()
// Use the full public fingerprint to choose the shape of a repeating guilloché.
const pattern = computed(() => {
  let seed = 17
  for (const char of props.fingerprint) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0
  const petals = 5 + seed % 8
  const repeats = 19 + (seed >>> 4) % 14
  const depth = 10 + (seed >>> 8) % 18
  const path = Array.from({ length: petals * 2 }, (_, i) => {
    const t = i * Math.PI / petals
    const r = i % 2 ? 44 - depth : 46
    const x = Math.cos(t), y = Math.sin(t)
    const tangent = r / petals
    const coords = (a: number, b: number) => (50 + a).toFixed(2) + ' ' + (50 + b).toFixed(2)
    return (i ? 'S' + coords(r*x + y*tangent, r*y - x*tangent) + ' ' : 'M') + coords(r*x,r*y)
  })
  // Close the last lobe with the same tangent as the first.
  return { d: path.join('') + 'S96 ' + (50 - 46 / petals).toFixed(2) + ' 96 50Z', repeats, step: 360 / petals / repeats, twist: (seed >>> 13) % 36 }
})
</script>
<template>
  <svg class="key-art" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".52" aria-hidden="true">
    <path :id="'lace-' + id" :d="pattern.d" />
    <use v-for="i in pattern.repeats" :key="i" :href="'#lace-' + id" :transform="'translate(50 50) rotate(' + (i * (pattern.step + pattern.twist / pattern.repeats)) + ') scale(' + (1 - .7*i/pattern.repeats) + ') translate(-50 -50)'"/>
  </svg>
</template>
<style scoped>
.key-art { display:block; width:70px; flex-shrink:0; color:var(--accent); transition:transform .85s cubic-bezier(.16,1,.3,1); }
@media (prefers-reduced-motion:no-preference) {
  :is(a:hover, .key-record:hover) .key-art { transform:rotate(22deg); }
}
</style>
