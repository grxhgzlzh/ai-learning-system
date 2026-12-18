<template>
  <div class="material-detail-page container" v-loading="loading">
    <template v-if="material">
      <div class="detail-layout">
        <!-- 主信息 -->
        <div class="detail-main">
          <div class="card detail-header">
            <img v-if="material.cover_image_url" :src="material.cover_image_url" class="detail-cover" alt="cover" />
            <div class="detail-header__info">
              <h1 class="detail-title">{{ material.title }}</h1>
              <div class="detail-meta">
                <el-tag effect="plain" type="primary">{{ material.category?.category_name }}</el-tag>
                <el-tag effect="plain">{{ difficultyLabel }}</el-tag>
                <el-tag v-for="tag in material.tags" :key="tag.tag_id" effect="plain" :color="tag.tag_color" text-color="#fff">
                  {{ tag.tag_name }}
                </el-tag>
              </div>

              <div class="detail-stats">
                <RatingStars :rating="material.avg_rating" :show-value="true" />
                <span><el-icon><View /></el-icon> {{ material.view_count }} 浏览</span>
                <span><el-icon><Pointer /></el-icon> {{ material.like_count }} 点赞</span>
                <span v-if="material.duration_minutes"><el-icon><Clock /></el-icon> {{ material.duration_minutes }} 分钟</span>
                <span><el-icon><Document /></el-icon> {{ material.language }}</span>
              </div>

              <div class="detail-author">
                <el-avatar :size="36" :src="material.uploader?.avatar_url">
                  {{ material.uploader?.nickname?.slice(0, 1) }}
                </el-avatar>
                <div>
                  <div class="author-name">{{ material.uploader?.nickname || '佚名' }}</div>
                  <div class="author-meta">{{ material.author || '作者未知' }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="card section">
            <h3 class="block-title">内容简介</h3>
            <p class="detail-desc">{{ material.description || '暂无简介' }}</p>

            <div class="detail-extra">
              <div v-if="material.publisher"><span>出版机构：</span>{{ material.publisher }}</div>
              <div v-if="material.publish_date"><span>发布日期：</span>{{ material.publish_date }}</div>
              <div v-if="material.source_url">
                <span>来源链接：</span>
                <a :href="material.source_url" target="_blank" rel="noopener">{{ material.source_url }}</a>
              </div>
            </div>
          </div>

          <!-- 评论 -->
          <div class="card section">
            <CommentList :material-id="material.material_id" />
          </div>
        </div>

        <!-- 侧边操作栏 -->
        <aside class="detail-side">
          <div class="card side-card">
            <template v-if="userStore.isLoggedIn">
              <el-button type="primary" class="side-btn" :loading="actionLoading" @click="onStartLearning">
                {{ progress?.progress_status === 'completed' ? '已完成 · 再次学习' : '开始学习' }}
              </el-button>
              <el-button class="side-btn" @click="onLike">
                <el-icon><Pointer /></el-icon> 点赞 ({{ material.like_count }})
              </el-button>
              <el-button class="side-btn" @click="openCollection">
                <el-icon><Star /></el-icon> 加入收藏
              </el-button>
              <router-link :to="`/learning/notes?materialId=${material.material_id}`">
                <el-button class="side-btn" plain><el-icon><Notebook /></el-icon> 查看 / 写笔记</el-button>
              </router-link>
            </template>
            <el-empty v-else description="登录后可学习、点赞与收藏" :image-size="90" />
          </div>
        </aside>
      </div>
    </template>

    <BaseEmpty v-else-if="!loading" description="资料不存在或已下架" />

    <!-- 收藏夹选择弹窗 -->
    <el-dialog v-model="collectionVisible" title="加入收藏夹" width="420px">
      <el-radio-group v-model="selectedCollection" class="collection-radio">
        <el-radio v-for="col in collections" :key="col.collection_id" :value="col.collection_id" class="collection-item">
          {{ col.collection_name }}（{{ col.item_count }}）
        </el-radio>
      </el-radio-group>
      <template #footer>
        <el-button @click="collectionVisible = false">取消</el-button>
        <el-button type="primary" :loading="actionLoading" @click="confirmCollection">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { materialApi, type Material } from '@/api/material';
import { collectionApi, progressApi, type CollectionItem, type ProgressItem } from '@/api/learning';
import { DIFFICULTY_MAP } from '@/constants/material';
import { useUserStore } from '@/store/user';
import RatingStars from '@/components/base/RatingStars.vue';
import CommentList from '@/components/comment/CommentList.vue';
import BaseEmpty from '@/components/base/BaseEmpty.vue';

const route = useRoute();
const userStore = useUserStore();

const material = ref<Material | null>(null);
const progress = ref<ProgressItem | null>(null);
const loading = ref(false);
const actionLoading = ref(false);

const collections = ref<CollectionItem[]>([]);
const selectedCollection = ref<number | undefined>();
const collectionVisible = ref(false);

const difficultyLabel = computed(() => (material.value ? DIFFICULTY_MAP[material.value.difficulty] : ''));

async function loadDetail() {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    material.value = await materialApi.detail(id);
    if (userStore.isLoggedIn) {
      progress.value = await progressApi.detail(id);
    }
  } finally {
    loading.value = false;
  }
}

async function onLike() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录');
    return;
  }
  actionLoading.value = true;
  try {
    const res = await materialApi.like(material.value!.material_id);
    material.value!.like_count = res.like_count;
    ElMessage.success('点赞成功');
  } finally {
    actionLoading.value = false;
  }
}

async function onStartLearning() {
  actionLoading.value = true;
  try {
    progress.value = await progressApi.start(material.value!.material_id);
    ElMessage.success('已开始学习，坚持下去！');
  } finally {
    actionLoading.value = false;
  }
}

async function openCollection() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning('请先登录');
    return;
  }
  const res = await collectionApi.mine({ page: 1, pageSize: 50 });
  collections.value = res.list || [];
  selectedCollection.value = collections.value[0]?.collection_id;
  collectionVisible.value = true;
}

async function confirmCollection() {
  if (!selectedCollection.value) {
    ElMessage.warning('请选择收藏夹');
    return;
  }
  actionLoading.value = true;
  try {
    await collectionApi.addMaterial(selectedCollection.value, material.value!.material_id);
    ElMessage.success('已加入收藏');
    collectionVisible.value = false;
  } finally {
    actionLoading.value = false;
  }
}

onMounted(loadDetail);
</script>

<style lang="scss" scoped>
.detail-layout {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 20px;
  margin-top: 8px;
}

.detail-header {
  display: flex;
  gap: 20px;
  padding: 24px;
}

.detail-cover {
  width: 220px;
  height: 160px;
  object-fit: cover;
  border-radius: 12px;
  flex-shrink: 0;
  background: #f1f5f9;
}

.detail-header__info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.detail-title {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.4;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
  font-size: 14px;
  color: #64748b;
}

.detail-author {
  display: flex;
  align-items: center;
  gap: 10px;

  .author-name {
    font-weight: 600;
    font-size: 14px;
  }

  .author-meta {
    font-size: 12px;
    color: #94a3b8;
  }
}

.block-title {
  font-size: 16px;
  margin-bottom: 12px;
}

.detail-desc {
  font-size: 14px;
  line-height: 1.9;
  color: #475569;
  white-space: pre-wrap;
}

.detail-extra {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
  color: #475569;

  span {
    color: #94a3b8;
  }
}

.side-card {
  position: sticky;
  top: 84px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.side-btn {
  width: 100%;
}

.collection-radio {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

@media (max-width: 960px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }
}
</style>
