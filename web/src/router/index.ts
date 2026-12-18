import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';
import { useUserStore } from '@/store/user';

NProgress.configure({ showSpinner: false });

const DefaultLayout = () => import('@/layouts/DefaultLayout.vue');
const AdminLayout = () => import('@/layouts/AdminLayout.vue');

const routes: RouteRecordRaw[] = [
  // ---------- 前台页面 ----------
  {
    path: '/',
    component: DefaultLayout,
    children: [
      { path: '', name: 'Home', component: () => import('@/views/home/index.vue'), meta: { title: '首页' } },
      { path: 'materials', name: 'MaterialList', component: () => import('@/views/material/list.vue'), meta: { title: '资料列表' } },
      { path: 'materials/:id', name: 'MaterialDetail', component: () => import('@/views/material/detail.vue'), meta: { title: '资料详情' } },
      { path: 'materials/upload', name: 'MaterialUpload', component: () => import('@/views/material/upload.vue'), meta: { title: '上传资料', requiresAuth: true } },
      { path: 'categories', name: 'CategoryList', component: () => import('@/views/category/index.vue'), meta: { title: '分类浏览' } },
      { path: 'tags', name: 'TagList', component: () => import('@/views/tag/index.vue'), meta: { title: '标签云' } },
      { path: 'search', name: 'Search', component: () => import('@/views/search/index.vue'), meta: { title: '搜索结果' } },
      { path: 'learning', name: 'Learning', component: () => import('@/views/learning/index.vue'), meta: { title: '我的学习', requiresAuth: true } },
      { path: 'learning/progress', name: 'LearningProgress', component: () => import('@/views/learning/progress.vue'), meta: { title: '学习进度', requiresAuth: true } },
      { path: 'learning/notes', name: 'LearningNotes', component: () => import('@/views/learning/notes.vue'), meta: { title: '我的笔记', requiresAuth: true } },
      { path: 'learning/collections', name: 'LearningCollections', component: () => import('@/views/learning/collections.vue'), meta: { title: '我的收藏', requiresAuth: true } },
      { path: 'user/profile', name: 'UserProfile', component: () => import('@/views/user/profile.vue'), meta: { title: '个人中心', requiresAuth: true } },
      { path: 'user/settings', name: 'UserSettings', component: () => import('@/views/user/settings.vue'), meta: { title: '账号设置', requiresAuth: true } },
    ],
  },

  // ---------- 登录 / 注册 ----------
  {
    path: '/auth/login',
    name: 'Login',
    component: () => import('@/views/auth/login.vue'),
    meta: { title: '登录' },
  },
  {
    path: '/auth/register',
    name: 'Register',
    component: () => import('@/views/auth/register.vue'),
    meta: { title: '注册' },
  },

  // ---------- 后台管理 ----------
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      { path: 'dashboard', name: 'AdminDashboard', component: () => import('@/views/admin/dashboard.vue'), meta: { title: '工作台', requiresAuth: true, requiresAdmin: true } },
      { path: 'users', name: 'AdminUsers', component: () => import('@/views/admin/users.vue'), meta: { title: '用户管理', requiresAuth: true, requiresAdmin: true } },
      { path: 'materials', name: 'AdminMaterials', component: () => import('@/views/admin/materials.vue'), meta: { title: '资料管理', requiresAuth: true, requiresAdmin: true } },
      { path: 'categories', name: 'AdminCategories', component: () => import('@/views/admin/categories.vue'), meta: { title: '分类管理', requiresAuth: true, requiresAdmin: true } },
      { path: 'comments', name: 'AdminComments', component: () => import('@/views/admin/comments.vue'), meta: { title: '评论管理', requiresAuth: true, requiresAdmin: true } },
    ],
  },

  // ---------- 404 ----------
  { path: '/404', name: 'NotFound', component: () => import('@/views/error/404.vue'), meta: { title: '页面不存在' } },
  { path: '/:pathMatch(.*)*', redirect: '/404' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// 全局前置守卫
router.beforeEach((to, _from, next) => {
  NProgress.start();
  document.title = `${(to.meta.title as string) || 'AI 学习资料管理系统'} · AI 学习资料管理系统`;

  const userStore = useUserStore();

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return next({ path: '/auth/login', query: { redirect: to.fullPath } });
  }

  if (to.meta.requiresAdmin && !userStore.isAdmin) {
    return next({ path: '/404' });
  }

  next();
});

router.afterEach(() => {
  NProgress.done();
});

export default router;
