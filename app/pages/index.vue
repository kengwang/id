<script setup lang="ts">
import friends from '../../content/friends.json'
import keys from '../../content/keys.generated.json'
usePageMeta('个人主页', 'Kengwang，C# / .NET 开发者。项目、GitHub 公开动态、公钥与友链。')
const key = keys[0]
const config = useRuntimeConfig()
const displayedFriends = [...friends.filter(friend => friend.group === 'Develop').slice(0, 3), ...friends.filter(friend => friend.group === 'CTFer').slice(0, 3)]
useHead({ script: [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Kengwang', alternateName: '坑王', url: new URL(config.app.baseURL, config.public.siteUrl).href, sameAs: ['https://github.com/kengwang', 'https://blog.kengwang.com.cn'] }) }] })
</script>

<template>
  <div>
    <HeroIdentity />
    <FeaturedProjects />
    <section class="key-invitation shell" aria-labelledby="key-heading">
      <div class="key-invitation-content"><AppIcon name="fingerprint" :size="42" /><h2 id="key-heading">公钥</h2><NuxtLink to="/keys/" class="button button-primary">查看公钥 <AppIcon name="right" :size="18" /></NuxtLink></div>
      <div v-if="key" class="key-specimen"><div class="specimen-heading"><AppIcon name="key" :size="27" /><span>OpenPGP</span></div><p class="specimen-name">{{ key.label }}</p><code class="specimen-fingerprint">{{ key.fingerprint.match(/.{1,4}/g)?.join(' ') }}</code><div class="specimen-footer"><span>{{ key.algorithm.replace('rsaEncryptSign', 'RSA') }}</span><span>{{ key.subkeys.length }} 个子钥</span></div><NuxtLink to="/keys/" class="specimen-link">查看指纹与来源 <AppIcon name="external" :size="17" /></NuxtLink></div>
    </section>
    <ActivityFeed />
    <section class="friends-preview shell" aria-labelledby="friends-heading">
      <div><h2 id="friends-heading">友链</h2><NuxtLink to="/friends/" class="text-link">查看友链 <AppIcon name="external" :size="17" /></NuxtLink></div>
      <div class="friend-cloud"><a v-for="friend in displayedFriends" :key="friend.url" :href="friend.url" target="_blank" rel="noopener noreferrer" class="friend-chip"><FriendAvatar :name="friend.name" :src="friend.avatar" /><span>{{ friend.name }}</span><AppIcon name="external" :size="15" /></a></div>
    </section>
  </div>
</template>
