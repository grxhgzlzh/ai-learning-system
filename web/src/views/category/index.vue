<template>
  <div class="category-page container">
    <div class="section-title">
      <h2>分类浏览</h2>
    </div>

    <div v-loading="loading">
      <div v-for="root in categories" :key="root.category_id" class="category-block card">
        <div class="category-block__head">
          <span class="category-icon">{{ root.icon_url || '📚' }}</span>
          <router-link :to="`/materials?categoryId=${root.category_id}`" class="category-name">
            {{ root.category_name }}
          </router-link>
          <span class="category-desc">{{ root.description }}</span>
        </div>

        <div v-if="root.children?.length" class="category-children">
          <router-link
            v-for="child in root.children"
            :key="child.category_id"
            :to="`/materials?categoryId=${child.category_id}`"
            class="child-item"
          >
            {{ child.category_name }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { categoryApi, type Category } from '@/api/material';

const categories = ref<Category[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    categories.value = await categoryApi.tree();
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.category-block {
  margin-bottom: 18px;
  padding: 20px;

  &__head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }

  .category-icon {
    font-size: 24px;
  }

  .category-name {
    font-size: 17px;
    font-weight: 700;
    color: #1e293b;
  }

  .category-desc {
    font-size: 13px;
    color: #94a3b8;
  }
}

.category-children {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.child-item {
  padding: 7px 16px;
  border-radius: 18px;
  background: #f1f5f9;
  font-size: 14px;
  color: #475569;

  &:hover {
    background: #dbeafe;
    color: #3b82f6;
  }
}
</style>
