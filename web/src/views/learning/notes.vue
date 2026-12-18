<template>
  <div class="notes-page container" v-loading="loading">
    <div class="section-title">
      <h2>我的笔记</h2>
      <el-button type="primary" @click="openCreate">
        <el-icon><Plus /></el-icon> 写笔记
      </el-button>
    </div>

    <div class="note-grid">
      <div v-for="note in list" :key="note.note_id" class="note-card card">
        <div class="note-card__head">
          <router-link :to="`/materials/${note.material_id}`" class="note-title">{{ note.title }}</router-link>
          <el-tag :type="note.is_public ? 'success' : 'info'" size="small">
            {{ note.is_public ? '公开' : '私有' }}
          </el-tag>
        </div>

        <p class="note-content text-ellipsis-2">{{ note.content }}</p>

        <div class="note-card__foot">
          <router-link v-if="note.material" :to="`/materials/${note.material_id}`" class="note-material">
            📘 {{ note.material.title }}
          </router-link>
          <span class="note-time">{{ formatTime(note.update_time) }}</span>
        </div>

        <div class="note-card__actions">
          <el-button size="small" @click="openEdit(note)">编辑</el-button>
          <el-button size="small" type="danger" @click="onDelete(note)">删除</el-button>
        </div>
      </div>
    </div>

    <BaseEmpty v-if="!loading && list.length === 0" description="还没有笔记，记录下学习重点吧" />

    <!-- 编辑 / 新建弹窗 -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑笔记' : '写笔记'" width="640px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="关联资料" prop="material_id">
          <el-select v-model="form.material_id" placeholder="选择资料" class="full-width" filterable>
            <el-option v-for="m in materialOptions" :key="m.material_id" :label="m.title" :value="m.material_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="笔记标题" prop="title">
          <el-input v-model="form.title" maxlength="200" />
        </el-form-item>
        <el-form-item label="笔记内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="8" maxlength="20000" show-word-limit />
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
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import dayjs from 'dayjs';
import { noteApi, type NoteItem } from '@/api/learning';
import { materialApi, type Material } from '@/api/material';
import BaseEmpty from '@/components/base/BaseEmpty.vue';

const route = useRoute();

const list = ref<NoteItem[]>([]);
const materialOptions = ref<Material[]>([]);
const loading = ref(false);
const submitting = ref(false);

const dialogVisible = ref(false);
const editingId = ref<number | null>(null);
const formRef = ref<FormInstance>();

const form = reactive({
  material_id: undefined as number | undefined,
  title: '',
  content: '',
  is_public: 0 as 0 | 1,
});

const rules: FormRules = {
  material_id: [{ required: true, message: '请选择关联资料', trigger: 'change' }],
  title: [{ required: true, message: '请输入笔记标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入笔记内容', trigger: 'blur' }],
};

async function loadList() {
  loading.value = true;
  try {
    const materialId = route.query.materialId ? Number(route.query.materialId) : undefined;
    const res = await noteApi.mine({ page: 1, pageSize: 100, materialId });
    list.value = res.list || [];
  } finally {
    loading.value = false;
  }
}

async function loadMaterials() {
  const res = await materialApi.list({ page: 1, pageSize: 50 });
  materialOptions.value = res.list || [];
}

function openCreate() {
  editingId.value = null;
  form.material_id = route.query.materialId ? Number(route.query.materialId) : undefined;
  form.title = '';
  form.content = '';
  form.is_public = 0;
  dialogVisible.value = true;
}

function openEdit(note: NoteItem) {
  editingId.value = note.note_id;
  form.material_id = note.material_id;
  form.title = note.title;
  form.content = note.content;
  form.is_public = note.is_public as 0 | 1;
  dialogVisible.value = true;
}

async function onSubmit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    if (editingId.value) {
      await noteApi.update(editingId.value, { ...form, material_id: form.material_id! });
      ElMessage.success('笔记已更新');
    } else {
      await noteApi.create({ ...form, material_id: form.material_id! });
      ElMessage.success('笔记已创建');
    }
    dialogVisible.value = false;
    loadList();
  } finally {
    submitting.value = false;
  }
}

async function onDelete(note: NoteItem) {
  await ElMessageBox.confirm('确定删除这篇笔记吗？', '提示', { type: 'warning' });
  await noteApi.remove(note.note_id);
  ElMessage.success('已删除');
  loadList();
}

function formatTime(time: string) {
  return dayjs(time).format('YYYY-MM-DD HH:mm');
}

onMounted(() => {
  loadList();
  loadMaterials();
});
</script>

<style lang="scss" scoped>
.note-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.note-card {
  display: flex;
  flex-direction: column;
  gap: 12px;

  &__head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }

  .note-title {
    font-size: 16px;
    font-weight: 600;
    color: #1e293b;
  }

  .note-content {
    font-size: 14px;
    color: #475569;
    line-height: 1.7;
    flex: 1;
  }

  &__foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 13px;
    color: #94a3b8;

    .note-material {
      color: #3b82f6;
    }
  }

  &__actions {
    display: flex;
    gap: 8px;
  }
}

.full-width {
  width: 100%;
}
</style>
