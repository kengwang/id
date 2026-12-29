<script setup lang="ts">
import { chipLayout } from '#shared/chip'
const props=defineProps<{ fingerprint:string }>()
const chip=computed(()=>chipLayout(props.fingerprint))
</script>
<template>
  <span class="die" :style="{'--hue':chip.hue}" aria-hidden="true">
    <svg viewBox="0 0 100 100">
      <g v-for="(side,i) in chip.pins" :key="i" :transform="'rotate('+90*i+' 50 50)'">
        <rect v-for="pin in side" :key="pin.x" :x="pin.x-1.55" y="2" width="3.1" height="14" rx=".8" fill="#c49251" stroke="#724621" stroke-width=".36"/>
        <path v-for="pin in side" :key="'lit'+pin.x" :d="'M'+pin.x+' 3v8'" stroke="#ffdf91" stroke-width="1.5"/>
      </g>
      <rect x="10" y="10" width="80" height="81" rx="5" fill="#101219"/>
      <rect x="11" y="11" width="78" height="75" rx="4" fill="var(--case)" stroke="#fff3" stroke-width=".8"/>
      <g v-for="(side,i) in chip.pins" :key="'board'+i" :transform="'rotate('+90*i+' 50 50)'">
        <g v-for="pin in side" :key="pin.x">
          <path :d="pin.d" fill="none" stroke="var(--trace)" stroke-width=".72"/>
          <circle :cx="pin.x" cy="14" r="1.1" fill="#dbb277"/>
        </g>
      </g>
      <rect x="30" y="30" width="40" height="40" fill="#0e1014" rx="2" stroke="#e9c397"/>
      <circle cx="16" cy="16" r="2" fill="#ffe3ad"/>
    </svg>
    <KeyArt class="etch" :fingerprint="fingerprint"/>
  </span>
</template>
<style scoped>
.die { --case:hsl(var(--hue) 24% 18%); --trace:hsl(var(--hue) 42% 57%); display:inline-block; position:relative; width:100%; aspect-ratio:1; line-height:1; flex:none; filter:drop-shadow(1px 5px 3px #0e15162b); }
.die>svg { width:100%; }
.die .etch { position:absolute; inset:32%; width:36%; color:hsl(var(--hue) 80% 82%); }
</style>
