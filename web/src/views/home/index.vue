<template>
  <div class="home-page">
    <!-- 顶部 Banner -->
    <section class="home-hero">
      <div class="container">
        <h1 class="home-hero__title">发现优质 AI 学习资料</h1>
        <p class="home-hero__subtitle">课程、电子书、论文、教程与工具，一站式收集与管理</p>
        <div class="home-hero__search">
          <el-input v-model="keyword" placeholder="搜索你想学习的内容…" size="large" clearable @keyup.enter="onSearch">
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" size="large" @click="onSearch">搜索</el-button>
        </div>
      </div>
    </section>

    <div class="container">
      <!-- 分类导航 -->
      <section class="section">
        <div class="section-title">
          <h2>热门分类</h2>
          <router-link to="/categories" class="more-link">查看全部</router-link>
        </div>
        <div class="category-grid">
          <router-link v-for="cat in categories" :key="cat.category_id" :to="`/materials?categoryId=${cat.category_id}`" class="category-item card">
            <span class="category-item__icon">{{ cat.icon_url || '📚' }}</span>
            <span class="category-item__name">{{ cat.category_name }}</span>
            <span class="category-item__desc text-ellipsis">{{ cat.description }}</span>
          </router-link>
        </div>
      </section>

      <!-- 精选资料 -->
      <section class="section">
        <div class="section-title">
          <h2>精选推荐</h2>
          <router-link to="/materials" class="more-link">更多资料</router-link>
        </div>
        <MaterialGrid :materials="featured" :loading="loadingFeatured" />
      </section>

      <!-- 热门标签 -->
      <section class="section">
        <div class="section-title"><h2>热门标签</h2></div>
        <div class="tag-cloud">
          <router-link v-for="tag in tags" :key="tag.tag_id" :to="`/materials?tagId=${tag.tag_id}`" class="tag-item">
            {{ tag.tag_name }}
          </router-link>
        </div>
      </section>

      <!-- 最新资料 -->
      <section class="section">
        <div class="section-title">
          <h2>最新收录</h2>
          <router-link to="/materials" class="more-link">查看全部</router-link>
        </div>
        <MaterialGrid :materials="latest" :loading="loadingLatest" />
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { materialApi, categoryApi, tagApi, type Material, type Category, type Tag } from '@/api/material';
import MaterialGrid from '@/components/material/MaterialGrid.vue';

const router = useRouter();
const keyword = ref('');

const featured = ref<Material[]>([]);
const latest = ref<Material[]>([]);
const categories = ref<Category[]>([]);
const tags = ref<Tag[]>([]);

const loadingFeatured = ref(false);
const loadingLatest = ref(false);

function onSearch() {
  router.push({ path: '/search', query: keyword.value ? { keyword: keyword.value } : {} });
}

async function loadHome() {
  loadingFeatured.value = true;
  loadingLatest.value = true;
  try {
    const [featuredRes, latestRes, catRes, tagRes] = await Promise.all([
      materialApi.featured(),
      materialApi.list({ page: 1, pageSize: 8, sortBy: 'create_time' }),
      categoryApi.tree(),
      tagApi.hot(),
    ]);
    featured.value = featuredRes || [];
    latest.value = latestRes.list || [];
    categories.value = catRes || [];
    tags.value = tagRes || [];
  } finally {
    loadingFeatured.value = false;
    loadingLatest.value = false;
  }
}

onMounted(loadHome);
</script>

<style lang="scss" scoped>
.home-hero {
  padding: 56px 0 40px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  color: #fff;

  &__title {
    font-size: 32px;
    font-weight: 800;
    margin-bottom: 12px;
  }

  &__subtitle {
    font-size: 16px;
    opacity: 0.9;
    margin-bottom: 28px;
  }

  &__search {
    display: flex;
    gap: 12px;
    max-width: 560px;

    .el-input {
      flex: 1;
    }
  }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.category-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border-radius: 12px;
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(59, 130, 246, 0.18);
  }

  &__icon {
    font-size: 28px;
  }

  &__name {
    font-size: 16px;
    font-weight: 600;
  }

  &__desc {
    font-size: 13px;
    color: #64748b;
  }
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tag-item {
  padding: 8px 18px;
  border-radius: 20px;
  background: #fff;
  color: #475569;
  font-size: 14px;
  box-shadow: 0 1px 6px rgba(15, 23, 42, 0.08);
  transition: all 0.2s ease;

  &:hover {
    background: #3b82f6;
    color: #fff;
  }
}

.more-link {
  font-size: 14px;
  color: #3b82f6;
}
</style>
