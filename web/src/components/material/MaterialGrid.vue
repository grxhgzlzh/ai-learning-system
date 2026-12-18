<template>
  <div class="material-grid">
    <template v-if="!loading">
      <MaterialCard v-for="material in materials" :key="material.material_id" :material="material" />
      <BaseEmpty v-if="materials.length === 0" />
    </template>
    <el-skeleton v-else :rows="6" animated />
  </div>
</template>

<script setup lang="ts">
import MaterialCard from './MaterialCard.vue';
import BaseEmpty from '@/components/base/BaseEmpty.vue';
import type { Material } from '@/api/material';

defineProps<{
  materials: Material[];
  loading?: boolean;
}>();
</script>

<style lang="scss" scoped>
.material-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 20px;
}
</style>
