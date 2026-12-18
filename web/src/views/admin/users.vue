<template>
  <el-card v-loading="loading">
    <div class="toolbar">
      <el-select v-model="query.role" placeholder="角色" clearable class="toolbar-item" @change="search">
        <el-option label="学生" value="student" />
        <el-option label="教师" value="teacher" />
        <el-option label="管理员" value="admin" />
      </el-select>
      <el-select v-model="query.status" placeholder="状态" clearable class="toolbar-item" @change="search">
        <el-option label="正常" :value="1" />
        <el-option label="禁用" :value="0" />
      </el-select>
      <el-button type="primary" @click="search">查询</el-button>
    </div>

    <el-table :data="list" stripe>
      <el-table-column prop="user_id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" width="130" />
      <el-table-column prop="nickname" label="昵称" width="130" />
      <el-table-column prop="email" label="邮箱" min-width="200" show-overflow-tooltip />
      <el-table-column label="角色" width="100">
        <template #default="{ row }">
          <el-tag :type="roleTagType(row.user_role)" size="small">{{ roleLabel(row.user_role) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
            {{ row.status === 1 ? '正常' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="create_time" label="注册时间" width="170" />
      <el-table-column label="操作" width="140" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.status === 1"
            size="small"
            type="danger"
            @click="toggleStatus(row as AdminUser, 0)"
          >禁用</el-button>
          <el-button v-else size="small" type="success" @click="toggleStatus(row as AdminUser, 1)">解禁</el-button>
        </template>
      </el-table-column>
    </el-table>

    <BasePagination v-if="total > pageSize" v-model:page="page" :total="total" :page-size="pageSize" />
  </el-card>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { adminApi, type AdminUser } from '@/api/admin';
import BasePagination from '@/components/base/BasePagination.vue';

const list = ref<AdminUser[]>([]);
const total = ref(0);
const loading = ref(false);
const page = ref(1);
const pageSize = 12;

const query = reactive({ role: '', status: undefined as number | undefined });

async function loadList() {
  loading.value = true;
  try {
    const res = await adminApi.users({
      page: page.value,
      pageSize,
      role: query.role || undefined,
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

async function toggleStatus(user: AdminUser, status: number) {
  const action = status === 1 ? '解禁' : '禁用';
  await ElMessageBox.confirm(`确定${action}用户「${user.nickname}」吗？`, '提示', { type: 'warning' });
  await adminApi.updateUserStatus(user.user_id, status);
  ElMessage.success(`${action}成功`);
  loadList();
}

function roleLabel(role: string) {
  const map: Record<string, string> = { student: '学生', teacher: '教师', admin: '管理员' };
  return map[role] || role;
}

function roleTagType(role: string) {
  const map: Record<string, 'primary' | 'warning' | 'success'> = {
    student: 'primary',
    teacher: 'warning',
    admin: 'success',
  };
  return map[role] || 'primary';
}

onMounted(loadList);
</script>

<style lang="scss" scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;

  .toolbar-item {
    width: 140px;
  }
}
</style>
