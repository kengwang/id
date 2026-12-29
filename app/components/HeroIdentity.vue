<script setup lang="ts">
import { site } from '../../content/site'
const asset = useAsset()
const pixel = defineModel<boolean>('pixel', { required: true })
const contacts = [
  { name: 'GitHub', url: site.github, icon: 'github' },
  { name: '博客', url: site.blog, icon: 'book' },
  { name: 'Telegram', url: site.telegram, icon: 'telegram' },
  { name: '邮件', url: 'mailto:' + site.email, icon: 'mail' },
] as const
let presses = 0, last = 0
function tap(e: MouseEvent) {
  if (!e.detail) { pixel.value = !pixel.value; return }
  presses = e.timeStamp - last < 600 ? presses + 1 : 1
  last = e.timeStamp
  if (presses === 3) { pixel.value = !pixel.value; presses = 0 }
}
function lens(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return
  const name = e.currentTarget as HTMLElement
  name.style.setProperty('--x', (e.clientX - name.getBoundingClientRect().x) + 'px')
}
</script>
<template>
  <section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title"><span class="name" @pointermove="lens">{{ site.name }}<span aria-hidden="true" :data-name="site.name"/></span><button class="name-period" aria-label="切换像素模式" :aria-pressed="pixel" @click="tap">.</button></h1>
      <p class="hero-intro" lang="en"><img :src="asset('images/avatar-230.webp')" alt="" width="34" height="34"><span>C# / .NET Developer</span></p>
      <div class="contacts">
        <a v-for="link in contacts" :key="link.url" :href="link.url" :target="link.icon !== 'mail' ? '_blank' : undefined" rel="noopener noreferrer">
          <AppIcon :name="link.icon" :size="22" :solid="true" /><span>{{ link.name }}</span>
        </a>
      </div>
    </div>
    <VoxelPortrait :pixel="pixel" />
  </section>
</template>

<style scoped>
.hero { display:grid; grid-template-columns: 48% 50%; justify-content:space-between; align-items:center; min-height:clamp(550px,74svh,790px); padding-block: 48px; }
.hero-copy { min-width:0; animation:copy-enter .85s cubic-bezier(.16,1,.3,1); }
h1 { display:flex; align-items:baseline; font-size:clamp(64px,7.48vw,96px); font-weight:765; line-height:1.08; letter-spacing:-.04em; margin-left:-.055em; }
.name { position:relative; }
.name-period { position:relative; padding:0; color:transparent; font:inherit; line-height:1; }
.name-period::before { content:""; position:absolute; left:10%; bottom:12%; width:.17em; height:.17em; border-radius:50%; background:var(--red); }
.name-period::after { content:""; position:absolute; inset:53% -46% -5%; border-radius:50%; }
.name-period:active::after { animation:ripple .5s both; }
@keyframes ripple { from { box-shadow:0 4px 0 0 var(--red); } to { box-shadow:0 4px 4px 28px transparent; } }
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .name:hover span::after { content:attr(data-name); position:absolute; inset:0; pointer-events:none; transform-origin:var(--x) center; background:var(--bg); mask-image:radial-gradient(circle at var(--x) 50%,black 4%,transparent 17%); transform:scale(1.045,1.11); text-shadow:1px 0 #ff614d,-1px 0 #6ecadd; }
}
.hero-intro { display:flex; align-items:center; gap:20px; margin-top:28px; font-size:clamp(16px,1.45vw,21px); font-weight:490; color:var(--muted); }
.hero-intro img { width:1.65em; height:auto; border-radius:50%; }
.contacts { display:flex; flex-wrap:wrap; gap:clamp(15px,2vw,32px); margin-top:42px; }
.contacts a { display:flex; gap:8px; align-items:center; font-weight:550; font-size:15px; min-height:44px; }
.contacts a:hover { color:var(--accent); }
.contacts span { display:block; }
.contacts a:hover span { animation:flip .32s ease-out; }
@keyframes flip { 48% { opacity:0; transform:translateY(-35%); } 49% { opacity:0; transform:translateY(35%); } }
@media(max-width:1000px) {
  .hero { min-height:490px; padding-block:65px; }
  h1 { font-size:7.7vw; }
  .contacts { gap:16px; }
  .contacts a { gap:5px; font-size:13px; }
}
@media(max-width:767px) {
  .hero { grid-template-columns:100%; padding:42px 0 28px; gap:16px; }
  h1 { font-size:min(15.5vw,88px); }
  .hero-intro { margin-top:14px; gap:14px; }
  .contacts { margin-top:16px; gap:clamp(10px,4.5vw,25px); }
  .contacts a { font-size:clamp(12px,3.35vw,15px); }
  .contacts svg { width:19px; }
}
@media(max-width:370px) {
  .contacts { justify-content:space-between; gap:4px; }
  .contacts a { gap:3px; }
}
</style>
