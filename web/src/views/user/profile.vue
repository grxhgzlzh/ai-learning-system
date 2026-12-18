<template>
  <div class="profile-page container" v-loading="loading">
    <div class="profile-card card">
      <el-avatar :size="80" :src="userStore.avatar">{{ userStore.nickname?.slice(0, 1) }}</el-avatar>
      <div class="profile-card__info">
        <h2 class="profile-name">{{ userStore.nickname }}</h2>
        <p class="profile-sub">@{{ userStore.userInfo?.username }}</p>
        <p class="profile-bio">{{ userStore.userInfo?.bio || '这个人很懒，还没有填写简介' }}</p>
        <div class="profile-tags">
          <el-tag size="small" :type="roleTagType">{{ roleLabel }}</el-tag>
          <el-tag size="small" type="info">注册于 {{ formatTime(userStore.userInfo?.create_time) }}</el-tag>
        </div>
      </div>
      <div class="profile-card__actions">
        <router-link to="/user/settings">
          <el-button type="primary">编辑资料</el-button>
        </router-link>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-item card">
        <div class="stat-num">{{ stats.total_materials }}</div>
        <div class="stat-label">在学资料</div>
      </div>
      <div class="stat-item card">
        <div class="stat-num">{{ stats.completed_count }}</div>
        <div class="stat-label">已完成</div>
      </div>
      <div class="stat-item card">
        <div class="stat-num">{{ stats.in_progress_count }}</div>
        <div class="stat-label">学习中</div>
      </div>
      <div class="stat-item card">
        <div class="stat-num">{{ formatMinutes(stats.total_study_minutes) }}</div>
        <div class="stat-label">累计学习</div>
      </div>
    </div>

    <div class="quick-grid">
      <router-link to="/learning/progress" class="quick-card card">
        <el-icon><TrendCharts /></el-icon>
        <span>学习进度</span>
      </router-link>
      <router-link to="/learning/notes" class="quick-card card">
        <el-icon><Notebook /></el-icon>
        <span>我的笔记</span>
      </router-link>
      <router-link to="/learning/collections" class="quick-card card">
        <el-icon><Star /></el-icon>
        <span>我的收藏</span>
      </router-link>
      <router-link to="/materials/upload" class="quick-card card">
        <el-icon><Upload /></el-icon>
        <span>上传资料</span>
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import dayjs from 'dayjs';
import { getUserStats } from '@/api/auth';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const stats = ref({ total_materials: 0, completed_count: 0, in_progress_count: 0, total_study_minutes: 0 });
const loading = ref(false);

const roleLabel = computed(() => {
  const map: Record<string, string> = { student: '学生', teacher: '教师', admin: '管理员' };
  return map[userStore.role] || userStore.role;
});

const roleTagType = computed(() => {
  const map: Record<string, 'primary' | 'warning' | 'success'> = {
    student: 'primary',
    teacher: 'warning',
    admin: 'success',
  };
  return map[userStore.role] || 'primary';
});

function formatMinutes(minutes: number) {
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`;
  return `${minutes}m`;
}

function formatTime(time?: string) {
  return time ? dayjs(time).format('YYYY-MM-DD') : '-';
}

onMounted(async () => {
  loading.value = true;
  try {
    stats.value = await getUserStats();
    if (!userStore.userInfo) await userStore.fetchProfile();
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.profile-card {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 28px;
  margin-bottom: 20px;

  &__info {
    flex: 1;
  }

  .profile-name {
    font-size: 22px;
    margin-bottom: 4px;
  }

  .profile-sub {
    font-size: 13px;
    color: #94a3b8;
    margin-bottom: 8px;
  }

  .profile-bio {
    font-size: 14px;
    color: #475569;
    margin-bottom: 12px;
  }

  .profile-tags {
    display: flex;
    gap: 8px;
  }
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.stat-item {
  padding: 20px;
  text-align: center;

  .stat-num {
    font-size: 26px;
    font-weight: 700;
    color: #3b82f6;
  }

  .stat-label {
    font-size: 13px;
    color: #64748b;
    margin-top: 4px;
  }
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 22px;
  color: #3b82f6;

  span {
    font-size: 14px;
    color: #1e293b;
  }
}

@media (max-width: 960px) {
  .stat-grid,
  .quick-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
