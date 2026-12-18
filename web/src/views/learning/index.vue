<template>
  <div class="learning-page container" v-loading="loading">
    <div class="section-title">
      <h2>我的学习</h2>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-grid">
      <div class="stat-card card">
        <div class="stat-card__icon blue"><el-icon><Collection /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.total_materials }}</div>
          <div class="stat-card__label">在学资料</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon green"><el-icon><CircleCheck /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.completed_count }}</div>
          <div class="stat-card__label">已完成</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon orange"><el-icon><Loading /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.in_progress_count }}</div>
          <div class="stat-card__label">学习中</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon purple"><el-icon><Clock /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ formatMinutes(stats.total_study_minutes) }}</div>
          <div class="stat-card__label">累计学习</div>
        </div>
      </div>
    </div>

    <!-- 快捷入口 -->
    <div class="entry-grid">
      <router-link to="/learning/progress" class="entry-card card">
        <el-icon :size="26"><TrendCharts /></el-icon>
        <h3>学习进度</h3>
        <p>跟踪每一份资料的学习进度</p>
      </router-link>
      <router-link to="/learning/notes" class="entry-card card">
        <el-icon :size="26"><Notebook /></el-icon>
        <h3>我的笔记</h3>
        <p>记录重点与心得体会</p>
      </router-link>
      <router-link to="/learning/collections" class="entry-card card">
        <el-icon :size="26"><Star /></el-icon>
        <h3>我的收藏</h3>
        <p>整理收藏的资料合集</p>
      </router-link>
      <router-link to="/materials/upload" class="entry-card card">
        <el-icon :size="26"><Upload /></el-icon>
        <h3>上传资料</h3>
        <p>分享你的学习资料</p>
      </router-link>
    </div>

    <!-- 最近在学 -->
    <div class="section">
      <div class="section-title">
        <h2>最近在学</h2>
        <router-link to="/learning/progress" class="more-link">查看全部</router-link>
      </div>
      <MaterialGrid :materials="recent" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { progressApi, type ProgressItem } from '@/api/learning';
import type { Material } from '@/api/material';

const stats = ref({ total_materials: 0, completed_count: 0, in_progress_count: 0, total_study_minutes: 0 });
const recent = ref<Material[]>([]);
const loading = ref(false);

function formatMinutes(minutes: number) {
  if (minutes >= 60) return `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`;
  return `${minutes}m`;
}

onMounted(async () => {
  loading.value = true;
  try {
    const [statsRes, progressRes] = await Promise.all([progressApi.stats(), progressApi.list({ page: 1, pageSize: 8 })]);
    stats.value = statsRes;
    recent.value = (progressRes.list || [])
      .map((p: ProgressItem) => p.material)
      .filter(Boolean) as Material[];
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px;

  &__icon {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    font-size: 22px;

    &.blue { background: #3b82f6; }
    &.green { background: #22c55e; }
    &.orange { background: #f59e0b; }
    &.purple { background: #8b5cf6; }
  }

  &__num {
    font-size: 24px;
    font-weight: 700;
  }

  &__label {
    font-size: 13px;
    color: #64748b;
  }
}

.entry-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.entry-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 22px;
  color: #3b82f6;

  h3 {
    font-size: 16px;
    color: #1e293b;
  }

  p {
    font-size: 13px;
    color: #64748b;
  }
}

.more-link {
  font-size: 14px;
  color: #3b82f6;
}

@media (max-width: 960px) {
  .stat-grid,
  .entry-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
