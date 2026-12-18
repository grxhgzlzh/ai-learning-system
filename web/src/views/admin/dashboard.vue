<template>
  <div class="admin-dashboard" v-loading="loading">
    <div class="stat-grid">
      <div class="stat-card card">
        <div class="stat-card__icon blue"><el-icon><User /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.total_users }}</div>
          <div class="stat-card__label">注册用户</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon green"><el-icon><Folder /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.total_materials }}</div>
          <div class="stat-card__label">资料总数</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon orange"><el-icon><Menu /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.total_categories }}</div>
          <div class="stat-card__label">分类数量</div>
        </div>
      </div>
      <div class="stat-card card">
        <div class="stat-card__icon purple"><el-icon><ChatDotRound /></el-icon></div>
        <div>
          <div class="stat-card__num">{{ stats.total_comments }}</div>
          <div class="stat-card__label">评论数量</div>
        </div>
      </div>
    </div>

    <el-card>
      <template #header><h3>最近收录资料</h3></template>
      <el-table :data="recent" stripe>
        <el-table-column prop="title" label="标题" min-width="240" show-overflow-tooltip />
        <el-table-column label="分类" width="120">
          <template #default="{ row }">{{ row.category?.category_name || '-' }}</template>
        </el-table-column>
        <el-table-column label="上传者" width="120">
          <template #default="{ row }">{{ row.uploader?.nickname || '-' }}</template>
        </el-table-column>
        <el-table-column prop="view_count" label="浏览" width="90" />
        <el-table-column prop="like_count" label="点赞" width="90" />
        <el-table-column prop="avg_rating" label="评分" width="90" />
        <el-table-column prop="create_time" label="收录时间" width="170" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminApi } from '@/api/admin';
import type { Material } from '@/api/material';

const stats = ref({ total_users: 0, total_materials: 0, total_categories: 0, total_comments: 0 });
const recent = ref<Material[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const res = await adminApi.dashboard();
    stats.value = res.stats;
    recent.value = res.recent_materials || [];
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
  margin-bottom: 20px;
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

h3 {
  font-size: 16px;
}

@media (max-width: 960px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
