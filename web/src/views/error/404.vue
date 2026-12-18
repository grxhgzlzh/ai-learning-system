<template>
  <div class="error-page">
    <div class="error-page__inner">
      <div class="error-code">404</div>
      <p class="error-text">页面不存在或已被移动</p>
      <el-button type="primary" size="large" @click="goHome">返回首页</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
const router = useRouter();
function goHome() {
  router.push('/');
}
</script>

<style lang="scss" scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe 0%, #ede9fe 100%);

  &__inner {
    text-align: center;
  }

  .error-code {
    font-size: 96px;
    font-weight: 800;
    background: linear-gradient(90deg, #3b82f6, #8b5cf6);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    line-height: 1;
  }

  .error-text {
    font-size: 18px;
    color: #475569;
    margin: 16px 0 28px;
  }
}
</style>
