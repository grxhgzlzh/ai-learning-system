<template>
  <router-link :to="`/materials/${material.material_id}`" class="material-card card card-hover">
    <div class="material-card__cover">
      <img v-if="material.cover_image_url" :src="material.cover_image_url" :alt="material.title" loading="lazy" />
      <div v-else class="cover-placeholder">
        <el-icon :size="34"><Reading /></el-icon>
      </div>
      <span class="cover-type">{{ typeLabel }}</span>
    </div>

    <div class="material-card__body">
      <h3 class="material-card__title text-ellipsis">{{ material.title }}</h3>
      <p class="material-card__desc text-ellipsis-2">{{ material.description || '暂无简介' }}</p>

      <div class="material-card__tags">
        <el-tag size="small" effect="plain" type="primary">{{ material.category?.category_name || '未分类' }}</el-tag>
        <el-tag size="small" effect="plain">{{ difficultyLabel }}</el-tag>
        <el-tag v-for="tag in material.tags?.slice(0, 2)" :key="tag.tag_id" size="small" effect="plain" :color="tag.tag_color" text-color="#fff">
          {{ tag.tag_name }}
        </el-tag>
      </div>

      <div class="material-card__meta">
        <RatingStars :rating="material.avg_rating" />
        <span class="meta-item"><el-icon><View /></el-icon>{{ material.view_count }}</span>
        <span class="meta-item"><el-icon><Pointer /></el-icon>{{ material.like_count }}</span>
      </div>

      <div class="material-card__author">
        <el-avatar :size="22" :src="material.uploader?.avatar_url">
          {{ material.uploader?.nickname?.slice(0, 1) }}
        </el-avatar>
        <span>{{ material.uploader?.nickname || '佚名' }}</span>
      </div>
    </div>
  </router-link>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import RatingStars from '@/components/base/RatingStars.vue';
import { MATERIAL_TYPE_MAP, DIFFICULTY_MAP } from '@/constants/material';
import type { Material } from '@/api/material';

const props = defineProps<{ material: Material }>();

const typeLabel = computed(() => MATERIAL_TYPE_MAP[props.material.material_type] || props.material.material_type);
const difficultyLabel = computed(() => DIFFICULTY_MAP[props.material.difficulty] || props.material.difficulty);
</script>

<style lang="scss" scoped>
.material-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0;
  background: #fff;

  &__cover {
    position: relative;
    height: 160px;
    overflow: hidden;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.3s ease;
    }

    .cover-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      background: linear-gradient(135deg, #3b82f6, #8b5cf6);
    }

    .cover-type {
      position: absolute;
      left: 10px;
      top: 10px;
      padding: 2px 10px;
      border-radius: 6px;
      background: rgba(15, 23, 42, 0.6);
      color: #fff;
      font-size: 12px;
    }
  }

  &__body {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    flex: 1;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  &__desc {
    font-size: 13px;
    color: #64748b;
    line-height: 1.6;
    min-height: 40px;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 13px;
    color: #64748b;

    .meta-item {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
  }

  &__author {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: #475569;
    margin-top: auto;
  }
}

.material-card:hover .material-card__cover img {
  transform: scale(1.06);
}
</style>
