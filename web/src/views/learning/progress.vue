<template>
  <div class="progress-page container" v-loading="loading">
    <div class="section-title">
      <h2>学习进度</h2>
      <el-select v-model="statusFilter" placeholder="全部状态" clearable class="status-select" @change="loadList">
        <el-option label="未开始" value="not_started" />
        <el-option label="学习中" value="in_progress" />
        <el-option label="已完成" value="completed" />
        <el-option label="已暂停" value="paused" />
      </el-select>
    </div>

    <div class="progress-list">
      <div v-for="item in list" :key="item.material_id" class="progress-item card">
        <router-link :to="`/materials/${item.material_id}`" class="progress-item__cover">
          <img v-if="item.material?.cover_image_url" :src="item.material.cover_image_url" alt="cover" />
          <div v-else class="cover-fallback">📘</div>
        </router-link>

        <div class="progress-item__body">
          <router-link :to="`/materials/${item.material_id}`" class="progress-title">
            {{ item.material?.title || `资料 #${item.material_id}` }}
          </router-link>

          <div class="progress-meta">
            <el-tag size="small" :color="statusMeta[item.progress_status].color" text-color="#fff">
              {{ statusMeta[item.progress_status].label }}
            </el-tag>
            <span><el-icon><Clock /></el-icon> {{ item.total_study_minutes }} 分钟</span>
            <span v-if="item.last_study_time">最近学习：{{ formatTime(item.last_study_time) }}</span>
          </div>

          <el-progress :percentage="item.progress_percent" :status="item.progress_percent === 100 ? 'success' : ''" />
        </div>

        <div class="progress-item__actions">
          <el-button v-if="item.progress_status !== 'completed'" type="primary" size="small" @click="onContinue(item)">继续学习</el-button>
          <el-button v-if="item.progress_status !== 'completed'" size="small" @click="onComplete(item)">标记完成</el-button>
          <el-tag v-else type="success" size="small">已完成</el-tag>
        </div>
      </div>
    </div>

    <BaseEmpty v-if="!loading && list.length === 0" description="还没有学习记录" />
    <BasePagination v-if="total > pageSize" v-model:page="page" :total="total" :page-size="pageSize" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { progressApi, type ProgressItem } from '@/api/learning';
import { PROGRESS_STATUS_MAP } from '@/constants/material';
import BaseEmpty from '@/components/base/BaseEmpty.vue';
import BasePagination from '@/components/base/BasePagination.vue';

const list = ref<ProgressItem[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const pageSize = 12;
const statusFilter = ref('');

const statusMeta = PROGRESS_STATUS_MAP;

async function loadList() {
  loading.value = true;
  try {
    const res = await progressApi.list({ page: page.value, pageSize, status: statusFilter.value || undefined });
    list.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

async function onContinue(item: ProgressItem) {
  await progressApi.start(item.material_id);
  ElMessage.success('已继续学习');
  loadList();
}

async function onComplete(item: ProgressItem) {
  await progressApi.complete(item.material_id);
  ElMessage.success('恭喜完成！');
  loadList();
}

function formatTime(time: string) {
  return dayjs(time).format('YYYY-MM-DD HH:mm');
}

onMounted(loadList);
</script>

<style lang="scss" scoped>
.status-select {
  width: 160px;
}

.progress-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.progress-item {
  display: flex;
  gap: 16px;
  padding: 18px;
  align-items: center;
}

.progress-item__cover {
  width: 120px;
  height: 80px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .cover-fallback {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    background: #f1f5f9;
  }
}

.progress-item__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.progress-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
}

.progress-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  font-size: 13px;
  color: #64748b;
}

.progress-item__actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
