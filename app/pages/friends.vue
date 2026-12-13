<script setup lang="ts">
import source from '../../content/friends.json'
import { site } from '../../content/site'
usePageMeta('友链', 'Kengwang 的友链，包含开发、安全与 CTF 站点。')
const query = ref(''), selectedGroup = ref('all')
const groups = [...new Set(source.map(friend => friend.group))]
const groupNames: Record<string, string> = { CTFer: '安全与 CTF', Develop: '开发与创造', '在看的V': '在看的 V' }
const friends = computed(() => source.filter(friend => (selectedGroup.value === 'all' || friend.group === selectedGroup.value) && [friend.name, friend.description, friend.url].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())))
function domain(url: string) { try { return new URL(url).hostname.replace(/^www\./, '') } catch { return url } }
</script>

<template>
  <div class="directory-page shell friends-page">
    <header class="page-heading"><NuxtLink to="/" class="back-link"><AppIcon name="left" :size="16" />首页</NuxtLink><h1>友链</h1></header>
    <div class="directory-toolbar"><div class="filter-tabs" role="group" aria-label="按友链分组筛选"><button :class="{ selected: selectedGroup === 'all' }" :aria-pressed="selectedGroup === 'all'" @click="selectedGroup = 'all'">所有朋友</button><button v-for="group in groups" :key="group" :class="{ selected: selectedGroup === group }" :aria-pressed="selectedGroup === group" @click="selectedGroup = group">{{ groupNames[group] || group }}</button></div><label class="search-field"><AppIcon name="search" :size="19" /><span class="sr-only">搜索朋友或站点</span><input v-model="query" type="search" placeholder="搜索朋友或站点"></label></div>
    <div class="results-bar"><span aria-live="polite">{{ friends.length }} 个友链</span><a :href="site.blog + '/links'" target="_blank" rel="noopener noreferrer" class="text-link">博客友链页 <AppIcon name="external" :size="15" /></a></div>
    <div v-if="!friends.length" class="empty-state"><AppIcon name="friends" :size="34" /><h2>没有匹配的友链</h2><button class="button button-quiet" @click="query = ''; selectedGroup = 'all'">清除筛选</button></div>
    <div class="friends-grid"><a v-for="friend in friends" :key="friend.url" :href="friend.url" target="_blank" rel="noopener noreferrer" class="friend-entry"><FriendAvatar :name="friend.name" :src="friend.avatar" /><div><h2>{{ friend.name }}</h2><p>{{ domain(friend.url) }}</p></div><AppIcon name="external" :size="20" /></a></div>
    <section class="exchange-links" aria-labelledby="exchange-heading"><AppIcon name="mail" :size="30" /><div><h2 id="exchange-heading">交换友链</h2><a :href="'mailto:' + site.friendEmail" class="text-link">{{ site.friendEmail }}</a></div><a :href="site.blog + '/links'" class="button button-quiet" target="_blank" rel="noopener noreferrer">申请说明 <AppIcon name="external" :size="17" /></a></section>
  </div>
</template>
