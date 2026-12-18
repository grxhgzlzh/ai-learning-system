<template>
  <footer class="base-footer">
    <div class="container">
      <div class="base-footer__links">
        <router-link to="/materials">全部资料</router-link>
        <router-link to="/categories">分类导航</router-link>
        <router-link to="/tags">热门标签</router-link>
      </div>
      <p class="base-footer__copyright">
        © {{ year }} AI 学习资料管理系统 · 让知识更易获取
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue';
const year = computed(() => new Date().getFullYear());
</script>

<style lang="scss" scoped>
.base-footer {
  background: #fff;
  border-top: 1px solid #e2e8f0;
  padding: 24px 0;
  margin-top: auto;

  &__links {
    display: flex;
    justify-content: center;
    gap: 24px;
    margin-bottom: 12px;

    a {
      font-size: 14px;
      color: #64748b;

      &:hover {
        color: #3b82f6;
      }
    }
  }

  &__copyright {
    text-align: center;
    font-size: 13px;
    color: #94a3b8;
  }
}
</style>
