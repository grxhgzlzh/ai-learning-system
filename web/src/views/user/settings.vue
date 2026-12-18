<template>
  <div class="settings-page container">
    <div class="settings-columns">
      <!-- 个人资料 -->
      <el-card class="settings-card">
        <template #header><h3>个人资料</h3></template>
        <el-form ref="profileRef" :model="profileForm" :rules="profileRules" label-width="90px">
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="profileForm.nickname" maxlength="50" />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="profileForm.email" />
          </el-form-item>
          <el-form-item label="头像 URL">
            <el-input v-model="profileForm.avatar_url" placeholder="头像图片链接" />
          </el-form-item>
          <el-form-item label="个人简介">
            <el-input v-model="profileForm.bio" type="textarea" :rows="4" maxlength="500" show-word-limit />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="profileSaving" @click="saveProfile">保存资料</el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- 修改密码 -->
      <el-card class="settings-card">
        <template #header><h3>修改密码</h3></template>
        <el-form ref="passwordRef" :model="passwordForm" :rules="passwordRules" label-width="100px">
          <el-form-item label="原密码" prop="old_password">
            <el-input v-model="passwordForm.old_password" type="password" show-password />
          </el-form-item>
          <el-form-item label="新密码" prop="new_password">
            <el-input v-model="passwordForm.new_password" type="password" show-password />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="passwordSaving" @click="changePwd">更新密码</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { updateProfile, changePassword } from '@/api/auth';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const profileRef = ref<FormInstance>();
const passwordRef = ref<FormInstance>();
const profileSaving = ref(false);
const passwordSaving = ref(false);

const profileForm = reactive({
  nickname: '',
  email: '',
  avatar_url: '',
  bio: '',
});

const passwordForm = reactive({
  old_password: '',
  new_password: '',
  confirmPassword: '',
});

const profileRules: FormRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
  email: [{ required: true, type: 'email', message: '邮箱格式不正确', trigger: 'blur' }],
};

const passwordRules: FormRules = {
  old_password: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  new_password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '新密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (value !== passwordForm.new_password) callback(new Error('两次输入的密码不一致'));
        else callback();
      },
      trigger: 'blur',
    },
  ],
};

async function saveProfile() {
  await profileRef.value?.validate();
  profileSaving.value = true;
  try {
    const updated = await updateProfile({ ...profileForm });
    userStore.userInfo = updated;
    ElMessage.success('资料已更新');
  } finally {
    profileSaving.value = false;
  }
}

async function changePwd() {
  await passwordRef.value?.validate();
  passwordSaving.value = true;
  try {
    await changePassword({ old_password: passwordForm.old_password, new_password: passwordForm.new_password });
    ElMessage.success('密码修改成功，请重新登录');
    passwordForm.old_password = '';
    passwordForm.new_password = '';
    passwordForm.confirmPassword = '';
  } finally {
    passwordSaving.value = false;
  }
}

onMounted(() => {
  const info = userStore.userInfo;
  if (info) {
    profileForm.nickname = info.nickname;
    profileForm.email = info.email;
    profileForm.avatar_url = info.avatar_url || '';
    profileForm.bio = info.bio || '';
  }
});
</script>

<style lang="scss" scoped>
.settings-columns {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.settings-card {
  h3 {
    font-size: 16px;
  }
}

@media (max-width: 960px) {
  .settings-columns {
    grid-template-columns: 1fr;
  }
}
</style>
