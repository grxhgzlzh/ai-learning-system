<template>
  <div class="tag-page container">
    <div class="section-title">
      <h2>热门标签</h2>
    </div>

    <div v-loading="loading" class="tag-cloud">
      <router-link
        v-for="tag in tags"
        :key="tag.tag_id"
        :to="`/materials?tagId=${tag.tag_id}`"
        class="tag-item"
        :style="{ background: tag.tag_color }"
      >
        {{ tag.tag_name }}
        <span class="tag-count">{{ tag.use_count }}</span>
      </router-link>
    </div>

    <BaseEmpty v-if="!loading && tags.length === 0" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { tagApi, type Tag } from '@/api/material';
import BaseEmpty from '@/components/base/BaseEmpty.vue';

const tags = ref<Tag[]>([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    tags.value = await tagApi.hot();
  } finally {
    loading.value = false;
  }
});
</script>

<style lang="scss" scoped>
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 22px;
  color: #fff;
  font-size: 15px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.12);
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-3px);
  }

  .tag-count {
    font-size: 12px;
    opacity: 0.85;
  }
}
</style>
