<script setup lang="ts">
import { motion, useReducedMotion } from 'motion-v'
import { projects } from '../../content/projects'
const selected = ref(0)
const project = computed(() => projects[selected.value]!)
const asset = useAsset()
const imageSrcset = useImageSrcset()
const reduce = useReducedMotion()
const tabs = ref<HTMLButtonElement[]>([])
function selectWithKey(event: KeyboardEvent, index: number) {
  let next = index
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % 2
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + 1) % 2
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = 1
  else return
  event.preventDefault(); selected.value = next; tabs.value[next]?.focus()
}
</script>

<template>
  <section class="work-section shell" aria-labelledby="work-heading">
    <div class="section-heading"><h2 id="work-heading">项目</h2><NuxtLink to="/projects/" class="text-link">查看项目 <AppIcon name="external" :size="17" /></NuxtLink></div>
    <div class="project-showcase">
      <div class="project-tabs" role="tablist" aria-label="精选项目">
        <button v-for="(item, index) in projects.slice(0, 2)" :id="'project-tab-' + index" :key="item.repo" :ref="el => { if (el) tabs[index] = el as HTMLButtonElement }" role="tab" :aria-selected="selected === index" :tabindex="selected === index ? 0 : -1" :aria-controls="'project-panel-' + index" :class="{ selected: selected === index }" @click="selected = index" @keydown="selectWithKey($event, index)">
          <AppIcon :name="index === 0 ? 'music' : 'file'" :size="20" />{{ item.name }}
        </button>
      </div>
      <div :id="'project-panel-' + selected" class="project-panel" role="tabpanel" :aria-labelledby="'project-tab-' + selected">
        <div class="project-visual">
          <motion.img :key="project.image" :src="asset(project.image!)" :srcset="imageSrcset(project)" sizes="(max-width: 767px) calc(100vw - 76px), 700px" :alt="project.imageAlt" :initial="reduce ? false : { scale: 0.97, opacity: 0.7 }" :animate="{ scale: 1, opacity: 1 }" :transition="{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }" width="1400" height="900" loading="lazy" />
        </div>
        <div class="project-story">
          <h3>{{ project.name }}</h3>
          <p>{{ project.description }}<template v-if="project.role === '主开发者'">担任主开发者。</template></p>
          <span class="project-language">{{ project.language }}</span>
          <a :href="'https://github.com/' + project.repo" class="text-link" target="_blank" rel="noopener noreferrer">查看源码 <AppIcon name="external" :size="18" /></a>
        </div>
      </div>
    </div>
    <div class="project-notes">
      <a v-for="item in projects.slice(2, 4)" :key="item.repo" :href="'https://github.com/' + item.repo" target="_blank" rel="noopener noreferrer"><AppIcon :name="item.name === 'ALRC' ? 'music' : 'code'" :size="24" /><span><strong>{{ item.name }}</strong><small>{{ item.name === 'ALRC' ? '歌词格式与工具' : '.NET 依赖注入容器' }}</small></span><AppIcon name="external" :size="18" /></a>
    </div>
  </section>
</template>
