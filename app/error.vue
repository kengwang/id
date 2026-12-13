<script setup lang="ts">
defineProps<{ error: { statusCode: number; message: string } }>()
</script>
<template>
  <div class="error-page shell">
    <span class="error-code">{{ error.statusCode }}</span>
    <h1>{{ error.statusCode === 404 ? '页面不存在' : '页面暂时无法打开' }}</h1>
    <p>{{ error.statusCode === 404 ? '检查一下地址，或者从首页重新出发。' : '请刷新重试，或者返回首页。' }}</p>
    <NuxtLink to="/" class="button button-primary" @click="clearError()">返回首页 <AppIcon name="right" /></NuxtLink>
  </div>
</template>
