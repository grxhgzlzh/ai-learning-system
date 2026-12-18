<template>
  <el-card v-loading="loading">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索标题" clearable class="toolbar-item" @keyup.enter="search" />
      <el-select v-model="query.status" placeholder="状态" clearable class="toolbar-item" @change="search">
        <el-option label="正常" :value="1" />
        <el-option label="下架" :value="0" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
    </div>

    <el-table :data="list" stripe>
      <el-table-column label="封面" width="90">
        <template #default="{ row }">
          <img v-if="row.cover_image_url" :src="row.cover_image_url" class="cover-img" alt="cover" />
          <div v-else class="cover-fallback">📘</div>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
      <el-table-column label="分类" width="120">
        <template #default="{ row }">{{ row.category?.category_name || '-' }}</template>
      </el-table-column>
      <el-table-column label="上传者" width="120">
        <template #default="{ row }">{{ row.uploader?.nickname || '-' }}</template>
      </el-table-column>
      <el-table-column prop="view_count" label="浏览" width="80" />
      <el-table-column prop="like_count" label="点赞" width="80" />
      <el-table-column prop="avg_rating" label="评分" width="80" />
      <el-table-column label="精选" width="90">
        <template #default="{ row }">
          <el-switch :model-value="row.is_featured === 1" @change="(val) => toggleFeatured(row as Material, Boolean(val))" />
        </template>
      </el-table-column>
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
            {{ row.status === 1 ? '正常' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="danger" @click="onDelete(row as Material)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination v-if="total > pageSize" v-model:page="page" :total="total" :page-size="pageSize" />
  </el-card>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { adminApi } from '@/api/admin';
import type { Material } from '@/api/material';
import BasePagination from '@/components/base/BasePagination.vue';

const list = ref<Material[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const pageSize = 12;

const query = reactive({ keyword: '', status: undefined as number | undefined });

async function loadList() {
  loading.value = true;
  try {
    const res = await adminApi.materials({
      page: page.value,
      pageSize,
      keyword: query.keyword || undefined,
      status: query.status,
    });
    list.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

function search() {
  page.value = 1;
  loadList();
}

async function toggleFeatured(row: Material, val: boolean) {
  await adminApi.toggleFeatured(row.material_id, val ? 1 : 0);
  ElMessage.success(val ? '已设为精选' : '已取消精选');
  loadList();
}

async function onDelete(row: Material) {
  await ElMessageBox.confirm(`确定删除资料「${row.title}」吗？`, '提示', { type: 'warning' });
  await adminApi.removeMaterial(row.material_id);
  ElMessage.success('已删除');
  loadList();
}

onMounted(loadList);
</script>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  .toolbar-item {
    width: 180px;
  }
}

.cover-img {
  width: 64px;
  height: 44px;
  object-fit: cover;
  border-radius: 6px;
}

.cover-fallback {
  width: 64px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f1f5f9;
  border-radius: 6px;
}
</style>
