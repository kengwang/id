<script setup lang="ts">
import friends from '../../content/friends.json'
import { site } from '../../content/site'
import keys from '../../content/keys.generated.json'
usePageMeta('个人主页', site.name + '，C# / .NET 开发者。项目、GitHub 公开动态、公钥与友链。')
const pixel = ref(false)
let sequence=''
let end:ReturnType<typeof setTimeout>
const retro=ref(false)
function konami(e:KeyboardEvent){
  if(e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.matches('input,textarea,select,[contenteditable]'))return
  const key=({ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyB:'b',KeyA:'a'} as Record<string,string>)[e.code]
  sequence=key?(sequence+key).slice(-10):''
  if(sequence!=='uuddlrlrba')return
  sequence=''
  retro.value=true
  clearTimeout(end)
  end=setTimeout(()=>{retro.value=false},10000)
}
const renderPixel=computed({get:()=>pixel.value||retro.value,set:(value:boolean)=>{retro.value=false;pixel.value=value}})
onMounted(()=>window.addEventListener('keydown',konami))
onBeforeUnmount(()=>{window.removeEventListener('keydown',konami);clearTimeout(end)})
const config = useRuntimeConfig()
const displayedFriends = [...friends.filter(friend => friend.group === 'Develop').slice(0, 3), ...friends.filter(friend => friend.group === 'CTFer').slice(0, 3)]
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: site.name, url: new URL(config.app.baseURL, config.public.siteUrl).href, sameAs: [site.github, site.blog] }) }] })
</script>

<template>
  <div class="home" :class="{ pixel:renderPixel }">
    <HeroIdentity v-model:pixel="renderPixel" />
    <FeaturedProjects />
    <ActivityFeed />
    <section class="directory-preview shell" aria-labelledby="key-heading">
      <h2 id="key-heading"><NuxtLink to="/keys/">公钥 <AppIcon name="external" :size="25" /></NuxtLink></h2>
      <div class="key-links">
        <NuxtLink v-for="key in keys" :key="key.id" :to="'/keys/#' + key.id">
          <KeyArt :fingerprint="key.fingerprint" />
          <div><strong>{{ key.label }}</strong><code>{{ key.fingerprint }}</code></div>
          <AppIcon name="right" :size="22" />
        </NuxtLink>
      </div>
    </section>
    <section class="directory-preview shell" aria-labelledby="friends-heading">
      <h2 id="friends-heading"><NuxtLink to="/friends/">友链 <AppIcon name="external" :size="25" /></NuxtLink></h2>
      <div class="friend-wall">
        <a v-for="friend in displayedFriends" :key="friend.url" :href="friend.url" target="_blank" rel="noopener noreferrer">
          <FriendAvatar :name="friend.name" :src="friend.avatar" /><span>{{ friend.name }}</span>
        </a>
      </div>
    </section>
  </div>
</template>
<style scoped>
.directory-preview { display:grid; grid-template-columns:36% 60%; justify-content:space-between; }
h2 a { display:inline-flex; gap:12px; align-items:center; }
a:hover { color:var(--accent); }
.key-links a { display:flex; gap:24px; align-items:center; padding-block:20px; }
.key-links a:first-child { padding-top:0; }
.key-links a + a { border-top:1px solid var(--line); }
.key-links strong { font-size:19px; font-weight:580; }
.key-links code { display:block; margin-top:4px; font-size:13px; color:var(--muted); overflow-wrap:anywhere; }
.key-links a > svg:last-child { flex-shrink:0; margin-left:auto; }
.friend-wall { display:grid; grid-template-columns:repeat(6,1fr); gap:20px; }
.friend-wall a { display:flex; flex-direction:column; text-align:center; align-items:center; gap:12px; font-size:13px; overflow-wrap:anywhere; }
.friend-wall .friend-avatar { width:clamp(54px,5.5vw,82px); height:auto; aspect-ratio:1; transition:transform .45s cubic-bezier(.16,1,.3,1); }
@media(min-width:768px) {
  .friend-wall a:nth-child(even) { translate:0 18px; }
}
@media(hover:hover) and (prefers-reduced-motion:no-preference) {
  .friend-wall a:hover .friend-avatar { transform:scale(1.24) rotate(-6deg); }
  .friend-wall a:hover + a .friend-avatar { transform:translateX(10px); }
  .friend-wall a:has(+ a:hover) .friend-avatar { transform:translateX(-10px); }
}
@media(max-width:767px) {
  .directory-preview { grid-template-columns:100%; gap:32px; }
  .friend-wall { grid-template-columns:repeat(3,1fr); }
  .key-links a { gap:14px; }
  .key-links code { font-size:11px; }
  .key-links strong { font-size:16px; }
  .key-links .key-art { width:50px; }
}
</style>
