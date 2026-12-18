<template>
  <div class="comment-list">
    <div class="comment-list__header">
      <h3>用户评论（{{ total }}）</h3>
    </div>

    <el-form v-if="userStore.isLoggedIn" class="comment-form" @submit.prevent>
      <el-input
        v-model="form.content"
        type="textarea"
        :rows="3"
        placeholder="写下你的评论…"
        maxlength="2000"
        show-word-limit
      />
      <div class="comment-form__footer">
        <el-rate v-model="form.rating" :max="5" allow-clear />
        <el-button type="primary" :loading="submitting" @click="onSubmit">发表评论</el-button>
      </div>
    </el-form>
    <el-empty v-else description="登录后即可发表评论" :image-size="80" />

    <div v-for="comment in comments" :key="comment.comment_id" class="comment-item">
      <el-avatar :size="40" :src="comment.user?.avatar_url">
        {{ comment.user?.nickname?.slice(0, 1) }}
      </el-avatar>
      <div class="comment-item__body">
        <div class="comment-item__meta">
          <span class="nickname">{{ comment.user?.nickname || '匿名用户' }}</span>
          <RatingStars v-if="comment.rating" :rating="comment.rating" />
          <span class="time">{{ formatTime(comment.create_time) }}</span>
        </div>
        <p class="comment-item__content">{{ comment.content }}</p>

        <div v-if="comment.replies?.length" class="comment-replies">
          <div v-for="reply in comment.replies" :key="reply.comment_id" class="comment-reply">
            <el-avatar :size="28" :src="reply.user?.avatar_url">
              {{ reply.user?.nickname?.slice(0, 1) }}
            </el-avatar>
            <div>
              <div class="comment-item__meta">
                <span class="nickname">{{ reply.user?.nickname || '匿名用户' }}</span>
                <span class="time">{{ formatTime(reply.create_time) }}</span>
              </div>
              <p class="comment-item__content">{{ reply.content }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <BaseEmpty v-if="!loading && comments.length === 0" description="还没有评论，来抢沙发" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import dayjs from 'dayjs';
import { commentApi, type CommentItem } from '@/api/learning';
import { useUserStore } from '@/store/user';
import RatingStars from '@/components/base/RatingStars.vue';
import BaseEmpty from '@/components/base/BaseEmpty.vue';

const props = defineProps<{ materialId: number }>();

const userStore = useUserStore();
const comments = ref<CommentItem[]>([]);
const total = ref(0);
const loading = ref(false);
const submitting = ref(false);

const form = reactive<{ content: string; rating: number | undefined }>({
  content: '',
  rating: undefined,
});

async function loadComments() {
  loading.value = true;
  try {
    const res = await commentApi.list(props.materialId, { page: 1, pageSize: 50 });
    comments.value = res.list || [];
    total.value = res.total || 0;
  } finally {
    loading.value = false;
  }
}

async function onSubmit() {
  if (!form.content.trim()) {
    ElMessage.warning('评论内容不能为空');
    return;
  }
  submitting.value = true;
  try {
    await commentApi.create(props.materialId, {
      content: form.content.trim(),
      rating: form.rating,
    });
    ElMessage.success('评论成功');
    form.content = '';
    form.rating = undefined;
    await loadComments();
  } finally {
    submitting.value = false;
  }
}

function formatTime(time?: string) {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : '';
}

onMounted(loadComments);
</script>

<style lang="scss" scoped>
.comment-list {
  &__header {
    margin-bottom: 16px;
    h3 {
      font-size: 18px;
    }
  }

  .comment-form {
    background: #f8fafc;
    border-radius: 12px;
    padding: 16px;
    margin-bottom: 24px;

    &__footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
    }
  }
}

.comment-item {
  display: flex;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 1px solid #f1f5f9;

  &__body {
    flex: 1;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 6px;

    .nickname {
      font-weight: 600;
      color: #1e293b;
      font-size: 14px;
    }

    .time {
      font-size: 12px;
      color: #94a3b8;
    }
  }

  &__content {
    font-size: 14px;
    color: #475569;
    line-height: 1.7;
  }
}

.comment-replies {
  margin-top: 12px;
  padding: 12px;
  background: #f8fafc;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.comment-reply {
  display: flex;
  gap: 10px;
}
</style>
