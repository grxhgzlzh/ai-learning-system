<template>
  <div class="default-layout">
    <BaseHeader />
    <main class="default-layout__main">
      <router-view />
    </main>
    <BaseFooter />
  </div>
</template>

<script setup lang="ts">
import BaseHeader from '@/components/layout/BaseHeader.vue';
import BaseFooter from '@/components/layout/BaseFooter.vue';
</script>

<style lang="scss" scoped>
.default-layout {
  min-height: 100%;
  display: flex;
  flex-direction: column;

  &__main {
    flex: 1;
    padding: 24px 0 40px;
  }
}
</style>
