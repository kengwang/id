<script setup lang="ts">
import { projects, contributions } from '../../content/projects'
import type { Project } from '../../shared/types'
usePageMeta('项目', 'Kengwang 的开源项目：HyPlayer、BiliDuang、Depository、ALRC，以及参与贡献的软件与工具。')
const { data, loading, error } = useGitHub()
const asset = useAsset()
const imageSrcset = useImageSrcset()
const query = ref(''), category = ref('all'), includeForks = ref(false), limit = ref(12)
const known = new Set([...projects, ...contributions].map(project => project.repo.toLowerCase()))
const more = computed(() => data.value.repositories.filter(repo => !known.has(repo.full_name.toLowerCase()) && (includeForks.value || !repo.fork)))
const matches = (project: Project) => [project.name, project.description, project.language].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())
const selectedProjects = computed(() => (category.value === 'contribution' ? [] : projects).filter(matches))
const selectedContributions = computed(() => (category.value === 'own' ? [] : contributions).filter(matches))
const repositories = computed(() => category.value === 'contribution' ? [] : more.value.filter(repo => [repo.name, repo.description, repo.language].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
const count = computed(() => selectedProjects.value.length + selectedContributions.value.length + repositories.value.length)
watch([query, category, includeForks], () => { limit.value = 12 })
</script>

<template>
  <div class="directory-page shell">
    <header class="page-heading"><NuxtLink to="/" class="back-link"><AppIcon name="left" :size="16" />首页</NuxtLink><h1>项目</h1></header>
    <div class="directory-toolbar"><div class="filter-tabs" role="group" aria-label="项目关系筛选"><button v-for="item in [{id:'all', label:'全部'}, {id:'own', label:'我的项目'}, {id:'contribution', label:'参与贡献'}]" :key="item.id" :class="{selected: category === item.id}" :aria-pressed="category === item.id" @click="category = item.id">{{ item.label }}</button></div><label class="search-field"><AppIcon name="search" :size="19" /><span class="sr-only">搜索项目或技术</span><input v-model="query" type="search" placeholder="搜索项目或技术"></label></div>
    <div class="results-bar"><span aria-live="polite">{{ count }} 个项目<span v-if="loading">，正在同步</span></span><label class="checkbox-label"><input v-model="includeForks" type="checkbox">包含 Fork 仓库</label></div>
    <p v-if="error" class="inline-notice" role="status"><AppIcon name="warning" :size="18" />{{ error }}</p>
    <div v-if="!count" class="empty-state"><AppIcon name="search" :size="32" /><h2>没有匹配的项目</h2><button class="button button-quiet" @click="query = ''; category = 'all'">清除筛选</button></div>
    <div v-if="selectedProjects.length" class="featured-project-grid">
      <article v-for="project in selectedProjects" :key="project.repo" :class="['portfolio-project', { 'has-image': project.image }]"><a v-if="project.image" :href="'https://github.com/' + project.repo" class="portfolio-image" target="_blank" rel="noopener noreferrer"><img :src="asset(project.image)" :srcset="imageSrcset(project)" sizes="(max-width: 767px) calc(100vw - 76px), 540px" :alt="project.imageAlt" width="1400" height="900" loading="lazy"></a><div class="portfolio-project-body"><h2><a :href="'https://github.com/' + project.repo" target="_blank" rel="noopener noreferrer">{{ project.name }}<AppIcon name="external" :size="22" /></a></h2><p>{{ project.description }}<template v-if="project.role === '主开发者'">担任主开发者。</template></p><span class="project-language">{{ project.language }}</span></div></article>
    </div>
    <section v-if="selectedContributions.length" class="contribution-section" aria-labelledby="contribution-heading"><h2 id="contribution-heading">参与贡献</h2><div class="contribution-list"><a v-for="project in selectedContributions" :key="project.repo" :href="'https://github.com/' + project.repo" target="_blank" rel="noopener noreferrer"><AppIcon name="pull" :size="27" /><div><h3>{{ project.name }}</h3><p>{{ project.description }}</p></div><AppIcon name="external" :size="22" /></a></div></section>
    <section v-if="repositories.length" class="repository-section" aria-labelledby="repository-heading"><h2 id="repository-heading">仓库</h2><div class="repository-grid"><a v-for="repo in repositories.slice(0, limit)" :key="repo.id" :href="repo.html_url" target="_blank" rel="noopener noreferrer" class="repository-item"><div><h3>{{ repo.name }}</h3><AppIcon name="external" :size="19" /></div><p v-if="repo.description">{{ repo.description }}</p><div class="repo-meta"><span>{{ repo.language || '代码与资料' }}</span><span v-if="repo.fork">Fork</span><span v-if="repo.archived">已归档</span><span><AppIcon name="star" :size="14" />{{ repo.stargazers_count }}</span></div></a></div><div v-if="limit < repositories.length" class="load-more"><button class="button button-quiet" @click="limit += 12">加载更多 <AppIcon name="down" :size="17" /></button><span>已显示 {{ Math.min(limit, repositories.length) }} / {{ repositories.length }}</span></div></section>
  </div>
</template>
