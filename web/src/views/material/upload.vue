<template>
  <div class="upload-page container">
    <div class="section-title">
      <h2>上传学习资料</h2>
    </div>

    <el-card class="upload-card">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px" @submit.prevent>
        <el-form-item label="资料标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入资料标题" maxlength="200" show-word-limit />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="所属分类" prop="category_id">
              <el-select v-model="form.category_id" placeholder="请选择分类" class="full-width">
                <el-option v-for="cat in categories" :key="cat.category_id" :label="cat.category_name" :value="cat.category_id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资料类型" prop="material_type">
              <el-select v-model="form.material_type" placeholder="请选择类型" class="full-width">
                <el-option v-for="opt in MATERIAL_TYPE_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="难度等级" prop="difficulty">
              <el-select v-model="form.difficulty" class="full-width">
                <el-option v-for="opt in DIFFICULTY_OPTIONS" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学习时长(分钟)" prop="duration_minutes">
              <el-input-number v-model="form.duration_minutes" :min="0" :max="100000" class="full-width" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标签">
          <el-select v-model="form.tags" multiple filterable allow-create default-first-option placeholder="输入标签后回车，可添加多个" class="full-width" />
        </el-form-item>

        <el-form-item label="资料简介" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" maxlength="5000" show-word-limit placeholder="简要介绍这份资料适合谁学习、能收获什么" />
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="来源链接">
              <el-input v-model="form.source_url" placeholder="https://" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="资料文件链接">
              <el-input v-model="form.file_url" placeholder="文件 URL（选填）" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="封面图">
          <el-upload
            :action="uploadUrl"
            :headers="uploadHeaders"
            name="file"
            accept="image/*"
            :show-file-list="false"
            :on-success="onCoverSuccess"
            :on-error="onUploadError"
          >
            <img v-if="form.cover_image_url" :src="form.cover_image_url" class="cover-preview" alt="cover" />
            <el-button v-else>上传封面</el-button>
          </el-upload>
          <el-input v-model="form.cover_image_url" class="cover-url" placeholder="或填写封面图 URL" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" :loading="submitting" @click="onSubmit">提交资料</el-button>
          <el-button size="large" @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { materialApi, categoryApi, type Category, type Material } from '@/api/material';
import { MATERIAL_TYPE_OPTIONS, DIFFICULTY_OPTIONS } from '@/constants/material';
import { useUserStore } from '@/store/user';

const router = useRouter();
const userStore = useUserStore();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const categories = ref<Category[]>([]);

const form = reactive({
  title: '',
  category_id: undefined as number | undefined,
  material_type: '',
  difficulty: 'beginner',
  duration_minutes: undefined as number | undefined,
  language: '中文',
  description: '',
  tags: [] as string[],
  source_url: '',
  file_url: '',
  cover_image_url: '',
});

const rules: FormRules = {
  title: [{ required: true, message: '请输入资料标题', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择分类', trigger: 'change' }],
  material_type: [{ required: true, message: '请选择资料类型', trigger: 'change' }],
  description: [{ required: true, message: '请填写资料简介', trigger: 'blur' }],
};

const uploadUrl = computed(() => `${import.meta.env.VITE_API_BASE_URL || '/api/v1'}/upload/image`);
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${userStore.accessToken}`,
}));

function onCoverSuccess(res: { url: string }) {
  form.cover_image_url = res.url;
  ElMessage.success('封面上传成功');
}

function onUploadError() {
  ElMessage.error('上传失败，请检查网络或文件类型');
}

async function onSubmit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    const payload = { ...form, difficulty: form.difficulty as Material['difficulty'] };
    const res = await materialApi.create(payload);
    ElMessage.success('资料提交成功');
    router.push(`/materials/${res.material_id}`);
  } finally {
    submitting.value = false;
  }
}

onMounted(async () => {
  categories.value = await categoryApi.tree();
});
</script>

<style lang="scss" scoped>
.upload-page {
  padding-top: 8px;
}

.upload-card {
  max-width: 860px;
}

.full-width {
  width: 100%;
}

.cover-preview {
  width: 120px;
  height: 80px;
  object-fit: cover;
  border-radius: 8px;
}

.cover-url {
  margin-top: 10px;
}
</style>
