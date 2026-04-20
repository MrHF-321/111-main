<template>
  <div class="not-found-page">
    <div class="not-found-card">
      <img class="not-found-image" :src="notFoundImage" alt="404" />
      <p class="not-found-code">404</p>
      <h1>页面不存在</h1>
      <p class="not-found-text">你访问的页面地址无效，或者该页面已经被移动。</p>

      <div class="not-found-actions">
        <el-button type="primary" @click="goHome">返回首页</el-button>
        <el-button @click="goBack">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

import notFoundImage from '@/assets/images/404.png'

const router = useRouter()

const goHome = () => {
  router.push('/home')
}

const goBack = () => {
  router.back()
}
</script>

<style scoped lang="scss">
.not-found-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(47, 107, 255, 0.14), transparent 30%),
    radial-gradient(circle at bottom right, rgba(78, 205, 196, 0.16), transparent 26%),
    linear-gradient(180deg, #f8fbff 0%, #edf4ff 100%);
}

.not-found-card {
  width: min(100%, 560px);
  padding: 36px 32px;
  border-radius: 28px;
  text-align: center;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(16px);
}

.not-found-image {
  width: min(100%, 320px);
  margin-bottom: 12px;
}

.not-found-code {
  margin: 0;
  color: #2f6bff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.24em;
}

.not-found-card h1 {
  margin: 12px 0 10px;
  color: #1f2937;
  font-size: clamp(28px, 5vw, 38px);
}

.not-found-text {
  margin: 0 auto 24px;
  max-width: 360px;
  color: #6b7280;
  line-height: 1.7;
}

.not-found-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

:deep(.el-button) {
  min-width: 128px;
  height: 44px;
  border-radius: 14px;
}
</style>
