<script setup lang="ts">
const props = defineProps<{ text?: string; source?: string; label?: string; errorMessage?: string; keyEffect?: boolean }>()
const lastCopy = useState('last-copy', () => 0)
const flight = ref(0)
const state = ref<'idle' | 'copying' | 'copied' | 'error'>('idle')
let timer: ReturnType<typeof setTimeout> | undefined
let controller: AbortController | undefined
onBeforeUnmount(() => { clearTimeout(timer); controller?.abort() })
async function copy() {
  if (state.value === 'copying') return
  state.value = 'copying'
  try {
    let text = props.text || ''
    if (props.source) {
      controller = new AbortController()
      const timeout = setTimeout(() => controller?.abort(), 6000)
      try {
        const response = await fetch(props.source, { signal: controller.signal })
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Cannot fetch public key')
        text = await response.text()
      } finally { clearTimeout(timeout) }
    }
    await navigator.clipboard.writeText(text)
    lastCopy.value = Date.now()
    if(props.keyEffect && !matchMedia('(prefers-reduced-motion: reduce)').matches) flight.value++
    state.value = 'copied'
  } catch { state.value = 'error' }
  clearTimeout(timer); timer = setTimeout(() => { state.value = 'idle' }, 3500)
}
</script>
<template>
  <div class="copy-control"><button class="button button-quiet" :disabled="state === 'copying'" @click="copy"><AppIcon :class="{ confirmed: state === 'copied' }" :name="state === 'copied' ? 'check' : 'copy'" :size="17" /><span>{{ state === 'copying' ? '正在复制' : state === 'copied' ? '已复制' : label || '复制' }}</span></button><span v-if="state === 'error'" role="status" class="copy-error">{{ errorMessage || '复制失败，请打开原文手动复制。' }}</span><span v-else class="sr-only" role="status">{{ state === 'copied' ? '已复制到剪贴板' : '' }}</span></div>
  <Teleport to="#teleports"><LazyKeyFlight v-if="flight && state==='copied'" :key="flight"/></Teleport>
</template>

<style scoped>
.confirmed { animation:check .35s cubic-bezier(.16,1,.3,1); }
@keyframes check { from { transform:scale(.4) rotate(-45deg); } }
</style>
