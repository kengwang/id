<script setup lang="ts">
import type {Skin} from '#shared/mascot'
defineProps<{skin:Skin; grab?:boolean}>()
</script>
<template>
  <svg viewBox="0 0 100 100" class="gear" aria-hidden="true">
    <g v-if="skin==='miner'||skin==='builder'" transform="rotate(8 48 20)">
      <path fill="#995329" d="M12 25V13H23V5H55V2H70V6H81V16H87V26H68V31H8V25Z"/>
      <path fill="#ffbb31" d="M15 24V14H23V7H61V5H70V9H78V17H83V24H66V28H10V24Z"/>
      <path fill="#ffdb7b" d="M29 6H42V23H29Z"/>
      <path fill="#252b30" d="M26 13H44V29H26Z"/>
      <path :fill="skin==='miner'?'#fff6ac':'#fe763c'" d="M29 16H41V26H29Z"/>
      <path v-if="skin==='miner'" d="M28 16L-12 0V37L28 26Z" fill="#ffcc42" opacity=".32"/>
    </g>
    <g v-if="skin==='engineer'" transform="rotate(11 40 48)">
      <path d="M7 37H70V59H7Z" stroke="#123a4c" stroke-width="4" fill="#70f7ff" fill-opacity=".7"/>
      <path d="M16 55L27 39M26 55L37 39" stroke="white" stroke-width="4"/>
    </g>
    <g v-if="skin==='mail'" transform="translate(46 57)">
      <rect width="42" height="28" fill="#ffd894" stroke="#914227" stroke-width="3"/>
      <path d="M0 1L21 17L42 1" fill="#fff6de" stroke="#914227" stroke-width="3"/>
    </g>
    <g v-if="skin==='chip'" transform="translate(60 60)">
      <path fill="none" stroke="#eab34e" stroke-width="33" stroke-dasharray="3 4" d="M6 14H31"/>
      <rect width="32" height="28" rx="3" fill="#24252a"/><path fill="#83ffe6" d="M6 6H12V12H18V6H24V12H18V18H24V24H18V18H12V24H6Z"/>
    </g>
    <g v-if="skin==='confused'" fill="#fb842b"><path d="M70 3H90V8H95V20H86V26H79V16H87V10H77V15H69ZM79 30H86V37H79Z"/></g>
    <g v-if="grab || skin==='key'||skin==='chip'||skin==='mail'||skin==='panic'">
      <g v-for="(side,i) in [-1,1]" :key="i" :transform="'translate('+(side<0?13:85)+' '+(skin==='panic'?12:70)+') rotate('+(side*18)+')'">
        <path fill="#292d33" d="M-11 -6H11V9H-11Z"/><rect x="-8" y="-2" width="16" height="9" fill="#ed4324"/>
        <path stroke="#f8e6c2" stroke-width="5" d="M-8 -1V-10M-1 -1V-12M6 -1V-11"/>
      </g>
    </g>
  </svg>
</template>
<style scoped>
.gear {position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
</style>
