<template>
  <header class="base-header">
    <div class="container base-header__inner">
      <router-link to="/" class="base-header__logo">
        <img src="/favicon.svg" alt="logo" class="logo-icon" />
        <span class="logo-text">AI 学习资料库</span>
      </router-link>

      <nav class="base-header__nav">
        <router-link to="/" class="nav-item" active-class="is-active">首页</router-link>
        <router-link to="/materials" class="nav-item" active-class="is-active">资料</router-link>
        <router-link to="/categories" class="nav-item" active-class="is-active">分类</router-link>
        <router-link to="/tags" class="nav-item" active-class="is-active">标签</router-link>
      </nav>

      <div class="base-header__search">
        <el-input
          v-model="keyword"
          placeholder="搜索资料、文章、课程…"
          clearable
          @keyup.enter="onSearch"
          @clear="onSearch"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <div class="base-header__actions">
        <template v-if="!userStore.isLoggedIn">
          <router-link to="/auth/login" class="btn-login">登录</router-link>
          <router-link to="/auth/register" class="btn-register">注册</router-link>
        </template>

        <el-dropdown v-else trigger="click" @command="onCommand">
          <div class="user-dropdown">
            <el-avatar :size="34" :src="userStore.avatar">
              {{ userStore.nickname?.slice(0, 1) }}
            </el-avatar>
            <span class="user-name">{{ userStore.nickname }}</span>
            <el-icon><ArrowDown /></el-icon>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="learning">我的学习</el-dropdown-item>
              <el-dropdown-item command="notes">我的笔记</el-dropdown-item>
              <el-dropdown-item command="collections">我的收藏</el-dropdown-item>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item v-if="userStore.isAdmin" command="admin">后台管理</el-dropdown-item>
              <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';

const router = useRouter();
const userStore = useUserStore();
const keyword = ref('');

function onSearch() {
  router.push({ path: '/search', query: keyword.value ? { keyword: keyword.value } : {} });
}

function onCommand(command: string) {
  switch (command) {
    case 'learning':
      router.push('/learning');
      break;
    case 'notes':
      router.push('/learning/notes');
      break;
    case 'collections':
      router.push('/learning/collections');
      break;
    case 'profile':
      router.push('/user/profile');
      break;
    case 'admin':
      router.push('/admin/dashboard');
      break;
    case 'logout':
      userStore.logout();
      router.push('/');
      break;
  }
}
</script>

<style lang="scss" scoped>
.base-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  box-shadow: 0 1px 8px rgba(15, 23, 42, 0.08);

  &__inner {
    display: flex;
    align-items: center;
    gap: 28px;
    height: 64px;
  }

  &__logo {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;

    .logo-icon {
      width: 30px;
      height: 30px;
    }

    .logo-text {
      font-size: 18px;
      font-weight: 700;
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
  }

  &__nav {
    display: flex;
    gap: 20px;

    .nav-item {
      font-size: 15px;
      color: #475569;
      padding: 6px 2px;
      position: relative;

      &.is-active {
        color: #3b82f6;
        font-weight: 600;

        &::after {
          content: '';
          position: absolute;
          left: 0;
          right: 0;
          bottom: -4px;
          height: 2px;
          border-radius: 2px;
          background: #3b82f6;
        }
      }
    }
  }

  &__search {
    flex: 1;
    max-width: 360px;
  }

  &__actions {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .btn-login {
    font-size: 15px;
    color: #3b82f6;
  }

  .btn-register {
    font-size: 14px;
    padding: 7px 16px;
    border-radius: 8px;
    background: #3b82f6;
    color: #fff;
  }

  .user-dropdown {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    outline: none;

    .user-name {
      font-size: 14px;
      color: #1e293b;
    }
  }
}
</style>
