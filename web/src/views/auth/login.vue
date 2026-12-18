<template>
  <div class="login-page">
    <div class="login-page__card card">
      <div class="login-page__brand">
        <img src="/favicon.svg" alt="logo" />
        <h1>AI 学习资料管理系统</h1>
        <p>积累知识，持续成长</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" @submit.prevent>
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" size="large" clearable>
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" size="large" show-password>
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>

        <el-button type="primary" size="large" class="login-btn" :loading="loading" @click="onLogin">
          登 录
        </el-button>
      </el-form>

      <div class="login-page__footer">
        还没有账号？<router-link to="/auth/register">立即注册</router-link>
      </div>

      <el-alert type="info" :closable="false" class="login-hint">
        演示账号：admin / zhangwei / liming，密码均为 123456
      </el-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { useUserStore } from '@/store/user';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const formRef = ref<FormInstance>();
const loading = ref(false);

const form = reactive({
  username: '',
  password: '',
});

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function onLogin() {
  await formRef.value?.validate();
  loading.value = true;
  try {
    await userStore.login(form);
    ElMessage.success('登录成功');
    const redirect = (route.query.redirect as string) || '/';
    router.push(redirect);
  } finally {
    loading.value = false;
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #dbeafe 0%, #ede9fe 100%);
  padding: 20px;

  &__card {
    width: 420px;
    padding: 36px 32px;
    border-radius: 16px;
  }

  &__brand {
    text-align: center;
    margin-bottom: 28px;

    img {
      width: 48px;
      height: 48px;
      margin: 0 auto 12px;
    }

    h1 {
      font-size: 20px;
      margin-bottom: 6px;
    }

    p {
      font-size: 13px;
      color: #94a3b8;
    }
  }

  .login-btn {
    width: 100%;
    margin-top: 8px;
  }

  &__footer {
    text-align: center;
    margin-top: 18px;
    font-size: 14px;
    color: #64748b;

    a {
      color: #3b82f6;
    }
  }

  .login-hint {
    margin-top: 16px;
  }
}
</style>
