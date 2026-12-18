<template>
  <el-card v-loading="loading">
    <el-table :data="list" stripe>
      <el-table-column prop="comment_id" label="ID" width="80" />
      <el-table-column label="评论人" width="130">
        <template #default="{ row }">{{ row.user?.nickname || '-' }}</template>
      </el-table-column>
      <el-table-column label="所属资料" min-width="200">
        <template #default="{ row }">{{ row.material?.title || '-' }}</template>
      </el-table-column>
      <el-table-column prop="content" label="评论内容" min-width="240" show-overflow-tooltip />
      <el-table-column label="评分" width="90">
        <template #default="{ row }">
          <span v-if="row.rating">⭐ {{ row.rating }}</span>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="like_count" label="点赞" width="80" />
      <el-table-column prop="create_time" label="时间" width="170" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
            {{ row.status === 1 ? '正常' : '已删除' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="110" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="danger" @click="onDelete(row as AdminComment)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination v-if="total > pageSize" v-model:page="page" :total="total" :page-size="pageSize" />
  </el-card>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { adminApi, type AdminComment } from '@/api/admin';
import BasePagination from '@/components/base/BasePagination.vue';

const list = ref<AdminComment[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const pageSize = 12;

async function loadList() {
  loading.value = true;
  try {
    const res = await adminApi.comments({ page: page.value, pageSize });
    list.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

async function onDelete(row: AdminComment) {
  await ElMessageBox.confirm('确定删除该评论吗？', '提示', { type: 'warning' });
  await adminApi.removeComment(row.comment_id);
  ElMessage.success('已删除');
  loadList();
}

onMounted(loadList);
</script>
