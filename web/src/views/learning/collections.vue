<template>
  <div class="collections-page container" v-loading="loading">
    <div class="section-title">
      <h2>我的收藏</h2>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon> 新建收藏夹
      </el-button>
    </div>

    <div class="collection-grid">
      <div v-for="col in list" :key="col.collection_id" class="collection-card card">
        <div class="collection-card__head">
          <div>
            <h3 class="collection-name">{{ col.collection_name }}</h3>
            <p class="collection-desc">{{ col.description || '暂无描述' }}</p>
          </div>
          <el-tag :type="col.is_public ? 'success' : 'info'" size="small">
            {{ col.is_public ? '公开' : '私有' }}
          </el-tag>
        </div>

        <div class="collection-meta">
          <span>收录 {{ col.item_count }} 份资料</span>
        </div>

        <el-collapse v-if="col.materials?.length" class="collection-materials">
          <el-collapse-item title="查看收录资料" :name="String(col.collection_id)">
            <div v-for="material in col.materials" :key="material.material_id" class="material-row">
              <router-link :to="`/materials/${material.material_id}`" class="material-title">
                {{ material.title }}
              </router-link>
              <el-button size="small" type="danger" link @click="onRemoveMaterial(col, material.material_id)">移除</el-button>
            </div>
          </el-collapse-item>
        </el-collapse>

        <div class="collection-card__actions">
          <el-button size="small" @click="openEdit(col)">编辑</el-button>
          <el-button size="small" type="danger" @click="onDelete(col)">删除</el-button>
        </div>
      </div>
    </div>

    <BaseEmpty v-if="!loading && list.length === 0" description="还没有收藏夹，新建一个吧" />

    <!-- 新建 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑收藏夹' : '新建收藏夹'" width="480px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="名称" prop="collection_name">
          <el-input v-model="form.collection_name" maxlength="100" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="500" />
        </el-form-item>
        <el-form-item label="是否公开">
          <el-switch v-model="form.is_public" :active-value="1" :inactive-value="0" active-text="公开" inactive-text="私有" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { collectionApi, type CollectionItem } from '@/api/learning';
import type { Material } from '@/api/material';
import BaseEmpty from '@/components/base/BaseEmpty.vue';

const list = ref<CollectionItem[]>([]);
const loading = ref(false);
const submitting = ref(false);

const dialogVisible = ref(false);
const editingId = ref<number | null>(null);
const formRef = ref<FormInstance>();

const form = reactive({
  collection_name: '',
  description: '',
  is_public: 0 as 0 | 1,
});

const rules: FormRules = {
  collection_name: [{ required: true, message: '请输入收藏夹名称', trigger: 'blur' }],
};

async function loadList() {
  loading.value = true;
  try {
    const res = await collectionApi.mine({ page: 1, pageSize: 50 });
    list.value = res.list || [];
    // 加载每个收藏夹的资料
    await Promise.all(
      list.value.map(async (col) => {
        const detail = await collectionApi.detail(col.collection_id);
        col.materials = detail.materials || [];
      })
    );
  } finally {
    loading.value = false;
  }
}

function openCreate() {
  editingId.value = null;
  form.collection_name = '';
  form.description = '';
  form.is_public = 0;
  dialogVisible.value = true;
}

function openEdit(col: CollectionItem) {
  editingId.value = col.collection_id;
  form.collection_name = col.collection_name;
  form.description = col.description || '';
  form.is_public = col.is_public as 0 | 1;
  dialogVisible.value = true;
}

async function onSubmit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    if (editingId.value) {
      await collectionApi.update(editingId.value, { ...form });
      ElMessage.success('收藏夹已更新');
    } else {
      await collectionApi.create({ ...form });
      ElMessage.success('收藏夹已创建');
    }
    dialogVisible.value = false;
    loadList();
  } finally {
    submitting.value = false;
  }
}

async function onDelete(col: CollectionItem) {
  await ElMessageBox.confirm(`确定删除收藏夹「${col.collection_name}」吗？`, '提示', { type: 'warning' });
  await collectionApi.remove(col.collection_id);
  ElMessage.success('已删除');
  loadList();
}

async function onRemoveMaterial(col: CollectionItem, materialId: number) {
  await ElMessageBox.confirm('确定从收藏夹移除该资料吗？', '提示', { type: 'warning' });
  await collectionApi.removeMaterial(col.collection_id, materialId);
  ElMessage.success('已移除');
  loadList();
}

onMounted(loadList);
</script>

<style lang="scss" scoped>
.collection-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.collection-card {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__head {
    display: flex;
    justify-content: space-between;
    gap: 10px;
  }

  .collection-name {
    font-size: 17px;
    font-weight: 600;
  }

  .collection-desc {
    font-size: 13px;
    color: #64748b;
    margin-top: 4px;
  }

  .collection-meta {
    font-size: 13px;
    color: #94a3b8;
  }

  &__actions {
    display: flex;
    gap: 8px;
  }
}

.collection-materials {
  border-top: 1px solid #f1f5f9;
}

.material-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 0;

  .material-title {
    font-size: 14px;
    color: #3b82f6;
  }
}
</style>
