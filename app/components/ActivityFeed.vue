<script setup lang="ts">
import { site } from '../../content/site'
const { data, loading, error, refresh } = useGitHub()
const events = computed(() => data.value.activities.slice(0, 6))
const formatDate = (value: string) => new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' }).format(new Date(value))
const updated = computed(() => data.value.activitiesUpdatedAt ? new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai' }).format(new Date(data.value.activitiesUpdatedAt)) : '')
function icon(type: string) { return type === 'PushEvent' ? 'commit' as const : type.includes('PullRequest') ? 'pull' as const : type === 'WatchEvent' ? 'star' as const : 'branch' as const }
</script>

<template>
  <section id="activity" class="activity-section shell" aria-labelledby="activity-heading">
    <div class="activity-intro"><AppIcon name="github" :size="36" /><h2 id="activity-heading">GitHub 动态</h2><a :href="site.github" class="text-link" target="_blank" rel="noopener noreferrer">前往 GitHub <AppIcon name="external" :size="17" /></a><div class="sync-status" role="status"><span v-if="updated">更新于 {{ updated }}</span><button class="icon-button" :disabled="loading" aria-label="刷新 GitHub 动态" title="刷新 GitHub 动态" @click="refresh(true)"><AppIcon name="refresh" :size="16" /></button></div></div>
    <div class="activity-content" :aria-busy="loading">
      <div v-if="loading && !events.length" class="activity-skeleton" aria-label="正在获取 GitHub 动态"><div v-for="i in 3" :key="i"><span /><span /></div></div>
      <ol v-else-if="events.length" class="activity-list">
        <li v-for="event in events" :key="event.id"><span class="event-icon"><AppIcon :name="icon(event.type)" :size="19" /></span><a :href="event.url" target="_blank" rel="noopener noreferrer"><span class="event-title">{{ event.title }} <strong>{{ event.repo.split('/').at(-1) }}</strong></span><span class="event-detail">{{ event.detail || event.repo }}</span></a><time :datetime="event.createdAt">{{ formatDate(event.createdAt) }}</time></li>
      </ol>
      <div v-else class="empty-state"><AppIcon name="branch" :size="30" /><h3>暂无公开动态</h3><a :href="site.github" class="text-link" target="_blank" rel="noopener noreferrer">前往 GitHub <AppIcon name="external" :size="17" /></a></div>
      <p v-if="error" class="inline-notice" role="status"><AppIcon name="warning" :size="18" />{{ error }}</p>
    </div>
  </section>
</template>
