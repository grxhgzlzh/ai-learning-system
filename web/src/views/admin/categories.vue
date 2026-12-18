<template>
  <el-card v-loading="loading">
    <div class="toolbar">
      <el-button type="primary" @click="openCreate(null)">
        <el-icon><Plus /></el-icon> 新增分类
      </el-button>
    </div>

    <el-table :data="tree" row-key="category_id" default-expand-all :tree-props="{ children: 'children' }">
      <el-table-column prop="category_name" label="分类名称" min-width="200" />
      <el-table-column prop="description" label="描述" min-width="260" show-overflow-tooltip />
      <el-table-column prop="sort_order" label="排序" width="90" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">
            {{ row.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button size="small" type="primary" @click="openCreate(row as Category)">添加子分类</el-button>
          <el-button size="small" @click="openEdit(row as Category)">编辑</el-button>
          <el-button size="small" type="danger" @click="onDelete(row as Category)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑分类' : '新增分类'" width="480px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="上级分类">
          <el-select v-model="form.parent_id" placeholder="作为一级分类" clearable class="full-width">
            <el-option v-for="root in rootOptions" :key="root.category_id" :label="root.category_name" :value="root.category_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类名称" prop="category_name">
          <el-input v-model="form.category_name" maxlength="100" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" maxlength="500" />
        </el-form-item>
        <el-form-item label="排序权重">
          <el-input-number v-model="form.sort_order" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { categoryApi, type Category } from '@/api/material';

const tree = ref<Category[]>([]);
const loading = ref(false);
const submitting = ref(false);

const dialogVisible = ref(false);
const editingId = ref<number | null>(null);
const formRef = ref<FormInstance>();

const form = reactive({
  parent_id: undefined as number | undefined,
  category_name: '',
  description: '',
  sort_order: 0,
});

const rules: FormRules = {
  category_name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
};

function flattenRoots(list: Category[]): Category[] {
  return list.flatMap((item) => [item, ...flattenRoots(item.children || [])]);
}

const rootOptions = ref<Category[]>([]);

async function loadTree() {
  loading.value = true;
  try {
    tree.value = await categoryApi.tree();
    rootOptions.value = flattenRoots(tree.value);
  } finally {
    loading.value = false;
  }
}

function openCreate(parent: Category | null) {
  editingId.value = null;
  form.parent_id = parent?.category_id;
  form.category_name = '';
  form.description = '';
  form.sort_order = 0;
  dialogVisible.value = true;
}

function openEdit(row: Category) {
  editingId.value = row.category_id;
  form.parent_id = row.parent_id || undefined;
  form.category_name = row.category_name;
  form.description = row.description || '';
  form.sort_order = row.sort_order;
  dialogVisible.value = true;
}

async function onSubmit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    if (editingId.value) {
      await categoryApi.update(editingId.value, { ...form });
      ElMessage.success('分类已更新');
    } else {
      await categoryApi.create({ ...form });
      ElMessage.success('分类已创建');
    }
    dialogVisible.value = false;
    loadTree();
  } finally {
    submitting.value = false;
  }
}

async function onDelete(row: Category) {
  await ElMessageBox.confirm(`确定删除分类「${row.category_name}」吗？`, '提示', { type: 'warning' });
  await categoryApi.remove(row.category_id);
  ElMessage.success('已删除');
  loadTree();
}

onMounted(loadTree);
</script>

<style lang="scss" scoped>
.toolbar {
  margin-bottom: 16px;
}

.full-width {
  width: 100%;
}
</style>
