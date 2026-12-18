<template>
  <aside class="admin-sidebar" :class="{ 'is-collapsed': appStore.sidebarCollapsed }">
    <div class="admin-sidebar__logo">
      <img src="/favicon.svg" alt="logo" />
      <span v-if="!appStore.sidebarCollapsed" class="logo-text">后台管理</span>
    </div>

    <el-menu
      :collapse="appStore.sidebarCollapsed"
      :collapse-transition="false"
      router
      background-color="#1e293b"
      text-color="#cbd5e1"
      active-text-color="#3b82f6"
      class="admin-sidebar__menu"
    >
      <el-menu-item index="/admin/dashboard">
        <el-icon><Odometer /></el-icon>
        <span>工作台</span>
      </el-menu-item>
      <el-menu-item index="/admin/users">
        <el-icon><User /></el-icon>
        <span>用户管理</span>
      </el-menu-item>
      <el-menu-item index="/admin/materials">
        <el-icon><Folder /></el-icon>
        <span>资料管理</span>
      </el-menu-item>
      <el-menu-item index="/admin/categories">
        <el-icon><Menu /></el-icon>
        <span>分类管理</span>
      </el-menu-item>
      <el-menu-item index="/admin/comments">
        <el-icon><ChatDotRound /></el-icon>
        <span>评论管理</span>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<script setup lang="ts">
import { useAppStore } from '@/store/app';
const appStore = useAppStore();
</script>

<style lang="scss" scoped>
.admin-sidebar {
  width: 220px;
  background: #1e293b;
  min-height: 100vh;
  transition: width 0.25s ease;
  flex-shrink: 0;

  &.is-collapsed {
    width: 64px;
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 64px;
    padding: 0 18px;
    color: #fff;

    img {
      width: 30px;
      height: 30px;
    }

    .logo-text {
      font-size: 16px;
      font-weight: 700;
      white-space: nowrap;
    }
  }

  &__menu {
    border-right: none;
    height: calc(100vh - 64px);
  }

  :deep(.el-menu-item) {
    border-radius: 8px;
    margin: 6px 10px;
  }
}
</style>
