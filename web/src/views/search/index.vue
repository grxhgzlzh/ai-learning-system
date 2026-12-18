<template>
  <div class="search-page container">
    <div class="search-box card">
      <el-input v-model="keyword" placeholder="输入关键词搜索资料…" size="large" clearable @keyup.enter="search">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>
      <el-button type="primary" size="large" @click="search">搜索</el-button>
    </div>

    <div class="search-result">
      <p class="result-tip">
        <template v-if="keyword">关键词「{{ keyword }}」共找到 {{ total }} 条结果</template>
        <template v-else>请输入关键词开始搜索</template>
      </p>

      <MaterialGrid :materials="materials" :loading="loading" />
      <BasePagination v-if="total > query.pageSize" v-model:page="query.page" :total="total" :page-size="query.pageSize" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { materialApi, type Material } from '@/api/material';
import MaterialGrid from '@/components/material/MaterialGrid.vue';
import BasePagination from '@/components/base/BasePagination.vue';

const route = useRoute();
const router = useRouter();

const keyword = ref((route.query.keyword as string) || '');
const materials = ref<Material[]>([]);
const total = ref(0);
const loading = ref(false);

const query = reactive({ page: 1, pageSize: 12 });

async function loadSearch() {
  loading.value = true;
  try {
    const res = await materialApi.search({ page: query.page, pageSize: query.pageSize, keyword: keyword.value });
    materials.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

function search() {
  query.page = 1;
  router.replace({ query: keyword.value ? { keyword: keyword.value } : {} });
  loadSearch();
}

onMounted(loadSearch);
</script>

<style lang="scss" scoped>
.search-box {
  display: flex;
  gap: 12px;
  padding: 20px;
  margin-bottom: 24px;

  .el-input {
    flex: 1;
  }
}

.result-tip {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 16px;
}
</style>
