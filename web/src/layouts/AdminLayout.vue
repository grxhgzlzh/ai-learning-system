<template>
  <div class="admin-layout" :class="{ 'is-collapsed': appStore.sidebarCollapsed }">
    <AdminSidebar />
    <div class="admin-layout__body">
      <AdminHeader />
      <main class="admin-layout__content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/store/app';
import AdminSidebar from '@/components/admin/AdminSidebar.vue';
import AdminHeader from '@/components/admin/AdminHeader.vue';

const appStore = useAppStore();
</script>

<style lang="scss" scoped>
.admin-layout {
  display: flex;
  min-height: 100%;

  &__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  &__content {
    flex: 1;
    padding: 20px;
    background: #f5f7fb;
  }
}
</style>
