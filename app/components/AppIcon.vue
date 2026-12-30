<script setup lang="ts">
import {
  PhPlay, PhPause, PhCube, PhImage, PhPlanet, PhSunHorizon, PhArrowCounterClockwise, PhPower,
  PhArrowUpRight, PhArrowRight, PhArrowLeft, PhKey, PhGithubLogo, PhEnvelopeSimple,
  PhSun, PhMoon, PhMonitor, PhCopy, PhCheck, PhDownloadSimple, PhMagnifyingGlass,
  PhGitBranch, PhGitCommit, PhGitPullRequest, PhStar, PhArrowClockwise, PhX,
  PhCode, PhFingerprint, PhBookOpen, PhUsersThree, PhCaretDown, PhWarningCircle,
  PhFileCode, PhTelegramLogo, PhShieldCheck, PhGlobe,
} from '@phosphor-icons/vue'
const icons = {
  play:PhPlay, pause:PhPause, cube:PhCube, image:PhImage, gravity:PhPlanet, sunset:PhSunHorizon, rewind:PhArrowCounterClockwise, power:PhPower,
  external: PhArrowUpRight, right: PhArrowRight, left: PhArrowLeft, key: PhKey,
  github: PhGithubLogo, mail: PhEnvelopeSimple, sun: PhSun, moon: PhMoon,
  system: PhMonitor, copy: PhCopy, check: PhCheck, download: PhDownloadSimple,
  search: PhMagnifyingGlass, branch: PhGitBranch, commit: PhGitCommit,
  pull: PhGitPullRequest, star: PhStar, refresh: PhArrowClockwise, close: PhX,
  code: PhCode, fingerprint: PhFingerprint, book: PhBookOpen, friends: PhUsersThree,
  down: PhCaretDown, warning: PhWarningCircle, file: PhFileCode,
  telegram: PhTelegramLogo, shield: PhShieldCheck, globe: PhGlobe,
}
defineProps<{ name: keyof typeof icons; size?: number; solid?: boolean }>()
</script>

<template>
  <component :is="icons[name]" :size="size || 20" :weight="solid ? 'fill' : 'regular'" aria-hidden="true" />
</template>
