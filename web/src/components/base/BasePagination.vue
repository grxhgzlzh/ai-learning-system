<template>
  <div class="base-pagination">
    <el-pagination
      :current-page="page"
      :page-size="pageSize"
      :total="total"
      :layout="layout"
      background
      @current-change="onChange"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    total: number;
    page: number;
    pageSize?: number;
    layout?: string;
  }>(),
  {
    pageSize: 12,
    layout: 'prev, pager, next, total',
  }
);

const emit = defineEmits<{ 'update:page': [number] }>();

const totalPages = computed(() => Math.ceil(props.total / props.pageSize));

function onChange(page: number) {
  if (page < 1 || page > totalPages.value) return;
  emit('update:page', page);
}
</script>

<style lang="scss" scoped>
.base-pagination {
  display: flex;
  justify-content: center;
  margin-top: 24px;
}
</style>
