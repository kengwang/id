<script setup lang="ts">
import { activityDays, monthGrid } from '#shared/activity'
import { site } from '../../content/site'
const { data, loading, error, refresh } = useGitHub()
const days = computed(() => activityDays(data.value.activities))
const months = computed(() => [...new Set([...days.value.keys()].map(day => day.slice(0,7)))].sort())
const month = ref('')
const current = computed(() => month.value || months.value.at(-1) || '')
const calendar = computed(() => monthGrid(current.value))
const selected = ref('')
const city = ref(false)
const pet=usePetEvent()
watch(city,on=>pet.show(on?'city':'plain'))
watch(loading,on=>{
  if(on)pet.show('loading',6500)
  else if(pet.cue.value.name==='loading')pet.show('plain')
})
watch(()=>data.value.activities[0]?.id,(id,previous)=>{
  if(id && previous && id!==previous)pet.show('mail',3200)
})
const events = computed(() => {
  if (selected.value) return days.value.get(selected.value) ?? []
  if (month.value) return [...days.value].filter(([date]) => date.startsWith(month.value)).flatMap(([, items]) => items)
  return data.value.activities.slice(0,6)
})
function clear() { selected.value = ''; month.value = '' }
watch(days, clear)
function changeMonth(delta:number) {
  selected.value = ''
  month.value = months.value[months.value.indexOf(current.value) + delta] || ''
}
const formatDate = (value: string) => new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit', timeZone: 'Asia/Shanghai' }).format(new Date(value))
const updated = computed(() => data.value.activitiesUpdatedAt ? new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Shanghai' }).format(new Date(data.value.activitiesUpdatedAt)) : '')
function icon(type: string) { return type === 'PushEvent' ? 'commit' as const : type.includes('PullRequest') ? 'pull' as const : type === 'WatchEvent' ? 'star' as const : 'branch' as const }
</script>

<template>
  <section id="activity" class="activity-section shell" aria-labelledby="activity-heading">
    <div class="activity-intro">
      <h2 id="activity-heading"><a :href="site.github" target="_blank" rel="noopener noreferrer">GitHub 动态 <AppIcon name="external" :size="25" /></a></h2>
      <div class="views" role="group" aria-label="GitHub 视图">
        <button :aria-pressed="!city" @click="city=false">动态日历</button>
        <button :aria-pressed="city" @click="city=true">贡献城市</button>
      </div>
      <div v-if="!city" class="sync-status" role="status">
        <span v-if="updated">更新于 {{ updated }}</span>
        <button class="icon-button" :disabled="loading" aria-label="刷新 GitHub 动态" title="刷新 GitHub 动态" @click="refresh(true)"><AppIcon name="refresh" :size="16" /></button>
      </div>
    </div>
    <div v-if="!city && current" class="calendar">
      <div class="month-nav">
        <button v-if="months.length > 1" class="icon-button" aria-label="上一个有动态的月份" :disabled="current === months[0]" @click="changeMonth(-1)"><AppIcon name="left" :size="16" /></button>
        <strong>{{ current.replace('-', ' / ') }}</strong>
        <button v-if="months.length > 1" class="icon-button" aria-label="下一个有动态的月份" :disabled="current === months.at(-1)" @click="changeMonth(1)"><AppIcon name="right" :size="16" /></button>
        <button v-if="selected || month" class="clear-date" @click="clear">最新动态 <AppIcon name="close" :size="14" /></button>
      </div>
      <div class="days" role="group" aria-label="按日期查看 GitHub 公开动态">
        <span v-for="name in '一二三四五六日'" :key="name">{{ name }}</span>
        <template v-for="d in calendar" :key="d.date">
          <button v-if="days.has(d.date)" :aria-pressed="selected === d.date" :style="{ gridColumn: d.column, '--level': Math.min(30, 9 + days.get(d.date)!.length * 3) + '%' }"
            :aria-label="d.date + '，' + days.get(d.date)!.length + ' 条动态'" :title="days.get(d.date)!.length + ' 条动态'" @click="selected = selected === d.date ? '' : d.date">{{ d.number }}</button>
          <span v-else :style="{ gridColumn: d.column }">{{ d.number }}</span>
        </template>
      </div>
    </div>
    <LazyContributionCity v-if="city" class="activity-content" :events="days"/>
    <div v-else class="activity-content" :aria-busy="loading">
      <div v-if="loading && !events.length" class="activity-skeleton" aria-label="正在获取 GitHub 动态"><div v-for="i in 3" :key="i"><span /><span /></div></div>
      <ol v-else-if="events.length" aria-live="polite" class="activity-list">
        <li v-for="event in events" :key="event.id"><span class="event-icon"><AppIcon :name="icon(event.type)" :size="19" /></span><a :href="event.url" target="_blank" rel="noopener noreferrer"><span class="event-title">{{ event.title }} <strong>{{ event.repo.split('/').at(-1) }}</strong></span><span class="event-detail">{{ event.detail || event.repo }}</span></a><time :datetime="event.createdAt">{{ formatDate(event.createdAt) }}</time></li>
      </ol>
      <div v-else class="empty-state"><AppIcon name="branch" :size="30" /><h3>暂无公开动态</h3><a :href="site.github" class="text-link" target="_blank" rel="noopener noreferrer">前往 GitHub <AppIcon name="external" :size="17" /></a></div>
      <p v-if="error" class="inline-notice" role="status"><AppIcon name="warning" :size="18" />{{ error }}</p>
    </div>
  </section>
</template>

<style scoped>
.activity-section { display:grid; grid-template-columns:36% 60%; justify-content:space-between; grid-template-rows:auto 1fr; }
.activity-intro a { display:inline-flex; gap:12px; align-items:center; }
.activity-intro a:hover { color:var(--accent); }
.views { display:flex; gap:20px; margin-top:16px; font-size:14px; color:var(--muted); }
.views button { padding-block:8px; border-bottom:2px solid transparent; }
.views button[aria-pressed=true] { color:var(--ink); border-color:var(--red); font-weight:600; }
.sync-status { margin:10px 0 28px; font-size:13px; }
.activity-content { grid-column:2; grid-row:1/3; min-width:0; }
.calendar { max-width:365px; }
.month-nav,.clear-date { display:flex; align-items:center; gap:8px; min-height:38px; }
.month-nav strong { font:600 15px var(--font-mono); }
.month-nav button:disabled { cursor:default; }
.clear-date { margin-left:auto; font-size:13px; color:var(--accent); }
.days { margin-top:12px; display:grid; grid-template-columns:repeat(7,1fr); gap:5px; font-size:13px; font-variant-numeric:tabular-nums; text-align:center; }
.days span,.days button { display:grid; place-items:center; height:36px; }
.days span { color:var(--muted); }
.days button { background:color-mix(in srgb,var(--red) var(--level),var(--bg)); border-radius:5px; font-weight:650; transition:background .2s,color .2s; }
.days button:hover,.days button[aria-pressed=true] { background:var(--accent); color:var(--accent-contrast); }
@media(max-width:767px) {
  .activity-section { display:block; }
  .activity-intro { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; }
  .views { order:3; width:100%; }
  .sync-status { margin:0; font-size:11px; }
  .calendar { margin:20px auto 32px; }
}
</style>
