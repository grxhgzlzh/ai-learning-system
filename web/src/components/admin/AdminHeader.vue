<template>
  <header class="admin-header">
    <div class="admin-header__left">
      <el-button text @click="appStore.toggleSidebar()">
        <el-icon :size="20"><Fold v-if="!appStore.sidebarCollapsed" /><Expand v-else /></el-icon>
      </el-button>
      <el-breadcrumb separator="/">
        <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">后台管理</el-breadcrumb-item>
        <el-breadcrumb-item>{{ route.meta.title || '页面' }}</el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="admin-header__right">
      <el-dropdown trigger="click" @command="onCommand">
        <div class="admin-user">
          <el-avatar :size="34" :src="userStore.avatar">
            {{ userStore.nickname?.slice(0, 1) }}
          </el-avatar>
          <span class="admin-user__name">{{ userStore.nickname }}</span>
          <el-icon><ArrowDown /></el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="home">返回前台</el-dropdown-item>
            <el-dropdown-item command="profile">个人中心</el-dropdown-item>
            <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { useAppStore } from '@/store/app';
import { useUserStore } from '@/store/user';

const route = useRoute();
const router = useRouter();
const appStore = useAppStore();
const userStore = useUserStore();

function onCommand(command: string) {
  if (command === 'home') router.push('/');
  if (command === 'profile') router.push('/user/profile');
  if (command === 'logout') {
    userStore.logout();
    router.push('/auth/login');
  }
}
</script>

<style lang="scss" scoped>
.admin-header {
  height: 64px;
  background: #fff;
  box-shadow: 0 1px 8px rgba(15, 23, 42, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;

  &__left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__right {
    display: flex;
    align-items: center;
  }

  .admin-user {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;

    &__name {
      font-size: 14px;
      color: #1e293b;
    }
  }
}
</style>
