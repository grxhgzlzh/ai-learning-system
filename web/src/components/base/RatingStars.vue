<template>
  <div class="rating-stars">
    <el-rate
      :model-value="Math.round(rating)"
      disabled
      :max="5"
      :size="size"
      show-score
      :score-template="scoreText"
    />
    <span v-if="showValue" class="rating-value">{{ rating.toFixed(1) }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    rating: number;
    size?: number;
    showValue?: boolean;
  }>(),
  {
    size: 14,
    showValue: false,
  }
);

const scoreText = computed(() => `${props.rating.toFixed(1)} 分`);
</script>

<style lang="scss" scoped>
.rating-stars {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  .rating-value {
    font-size: 13px;
    color: #f59e0b;
    font-weight: 600;
  }
}
</style>
