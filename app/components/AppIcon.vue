<script setup lang="ts">
import {
  PhArrowUpRight, PhArrowRight, PhArrowLeft, PhKey, PhGithubLogo, PhEnvelopeSimple,
  PhSun, PhMoon, PhMonitor, PhCopy, PhCheck, PhDownloadSimple, PhMagnifyingGlass,
  PhGitBranch, PhGitCommit, PhGitPullRequest, PhStar, PhArrowClockwise, PhX,
  PhCode, PhFingerprint, PhBookOpen, PhUsersThree, PhCaretDown, PhWarningCircle,
  PhFileCode, PhTelegramLogo, PhMusicNotes, PhShieldCheck, PhGlobe,
} from '@phosphor-icons/vue'
const icons = {
  external: PhArrowUpRight, right: PhArrowRight, left: PhArrowLeft, key: PhKey,
  github: PhGithubLogo, mail: PhEnvelopeSimple, sun: PhSun, moon: PhMoon,
  system: PhMonitor, copy: PhCopy, check: PhCheck, download: PhDownloadSimple,
  search: PhMagnifyingGlass, branch: PhGitBranch, commit: PhGitCommit,
  pull: PhGitPullRequest, star: PhStar, refresh: PhArrowClockwise, close: PhX,
  code: PhCode, fingerprint: PhFingerprint, book: PhBookOpen, friends: PhUsersThree,
  down: PhCaretDown, warning: PhWarningCircle, file: PhFileCode,
  telegram: PhTelegramLogo, music: PhMusicNotes, shield: PhShieldCheck, globe: PhGlobe,
}
defineProps<{ name: keyof typeof icons; size?: number }>()
</script>

<template>
  <component :is="icons[name]" :size="size || 20" weight="regular" aria-hidden="true" />
</template>
