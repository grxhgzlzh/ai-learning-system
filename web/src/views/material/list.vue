<template>
  <div class="material-list-page container">
    <div class="section-title">
      <h2>全部资料</h2>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-bar card">
      <el-input v-model="query.keyword" placeholder="标题 / 简介关键词" clearable class="filter-item" @keyup.enter="search">
        <template #prefix><el-icon><Search /></el-icon></template>
      </el-input>

      <el-select v-model="query.categoryId" placeholder="全部分类" clearable class="filter-item" @change="search">
        <el-option v-for="cat in categories" :key="cat.category_id" :label="cat.category_name" :value="cat.category_id" />
      </el-select>

      <el-select v-model="query.type" placeholder="资料类型" clearable class="filter-item" @change="search">
        <el-option v-for="opt in MATERIAL_TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>

      <el-select v-model="query.difficulty" placeholder="难度" clearable class="filter-item" @change="search">
        <el-option v-for="opt in DIFFICULTY_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>

      <el-select v-model="query.sortBy" placeholder="排序" class="filter-item" @change="search">
        <el-option label="最新发布" value="create_time" />
        <el-option label="最多浏览" value="view_count" />
        <el-option label="最多点赞" value="like_count" />
        <el-option label="评分最高" value="avg_rating" />
      </el-select>

      <el-button type="primary" @click="search">查询</el-button>
    </div>

    <!-- 资料网格 -->
    <MaterialGrid :materials="materials" :loading="loading" />

    <BasePagination v-if="total > query.pageSize" v-model:page="query.page" :total="total" :page-size="query.pageSize" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { materialApi, categoryApi, type Material, type Category } from '@/api/material';
import { MATERIAL_TYPE_OPTIONS, DIFFICULTY_OPTIONS } from '@/constants/material';
import MaterialGrid from '@/components/material/MaterialGrid.vue';
import BasePagination from '@/components/base/BasePagination.vue';

const route = useRoute();
const router = useRouter();

const materials = ref<Material[]>([]);
const categories = ref<Category[]>([]);
const total = ref(0);
const loading = ref(false);

const query = reactive({
  page: 1,
  pageSize: 12,
  keyword: (route.query.keyword as string) || '',
  categoryId: route.query.categoryId ? Number(route.query.categoryId) : undefined,
  type: (route.query.type as string) || '',
  difficulty: (route.query.difficulty as string) || '',
  sortBy: 'create_time',
  sortOrder: 'DESC' as 'ASC' | 'DESC',
  tagId: route.query.tagId ? Number(route.query.tagId) : undefined,
});

async function loadList() {
  loading.value = true;
  try {
    const res = await materialApi.list({ ...query });
    materials.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

function search() {
  query.page = 1;
  router.replace({ query: { ...route.query, ...pickQuery() } });
  loadList();
}

function pickQuery() {
  const q: Record<string, string | number | undefined> = {};
  if (query.keyword) q.keyword = query.keyword;
  if (query.categoryId) q.categoryId = query.categoryId;
  if (query.type) q.type = query.type;
  if (query.difficulty) q.difficulty = query.difficulty;
  if (query.tagId) q.tagId = query.tagId;
  return q;
}

onMounted(async () => {
  await categoryApi.tree().then((tree) => (categories.value = tree || []));
  loadList();
});
</script>

<style lang="scss" scoped>
.material-list-page {
  padding-top: 8px;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 20px;

  .filter-item {
    width: 180px;
  }
}
</style>
