# 前端规划方案

## 1. 概述

前端为前后端分离的单页应用（SPA），面向普通学习者与管理员两类用户。采用 Vue 3 组合式 API + TypeScript，组件化开发，统一 UI 组件库与状态管理，按业务域组织页面、接口与状态模块。

## 2. 技术选型

| 分类 | 选型 | 说明 |
| ---- | ---- | ---- |
| 视图框架 | Vue 3.4 | 组合式 API、`<script setup>` |
| 构建工具 | Vite 5 | 开发热更新、生产分包优化 |
| 开发语言 | TypeScript 5 | 类型约束、接口类型定义 |
| UI 组件库 | Element Plus 2.4 | 表单、表格、弹窗、分页等 |
| 状态管理 | Pinia 2.1 | 模块化 store + 持久化插件 |
| 路由 | Vue Router 4 | 懒加载、导航守卫、权限控制 |
| HTTP 客户端 | Axios 1.6 | 拦截器统一鉴权与错误处理 |
| 样式 | SASS | 变量、嵌套、BEM 风格命名 |
| 工具库 | dayjs、echarts、nprogress | 时间处理、图表、进度条 |

## 3. 目录结构

```
web/src/
├── api/            # 接口封装与 TS 类型（auth/material/learning/admin/request）
├── store/          # Pinia 状态（user/app/material）
├── router/         # 路由表与全局守卫
├── layouts/        # DefaultLayout 前台 / AdminLayout 后台
├── components/     # 公共组件（base/layout/material/comment/admin）
├── views/          # 页面（按业务域分目录）
├── constants/      # 类型、难度、状态等常量映射
├── assets/styles/  # 全局变量与公共样式
├── App.vue
└── main.ts
```

## 4. 页面与路由清单

### 4.1 前台（DefaultLayout）

| 路径 | 页面 | 鉴权 | 说明 |
| ---- | ---- | ---- | ---- |
| `/` | home/index | 否 | 首页：推荐、分类、标签、最新资料 |
| `/materials` | material/list | 否 | 资料列表：筛选、排序、分页 |
| `/materials/:id` | material/detail | 否 | 资料详情：信息、点赞、学习、收藏、评论 |
| `/materials/upload` | material/upload | 是 | 上传 / 编辑资料 |
| `/categories` | category/index | 否 | 分类导航树 |
| `/tags` | tag/index | 否 | 标签云 |
| `/search` | search/index | 否 | 关键词搜索结果 |
| `/learning` | learning/index | 是 | 学习中心：统计与快捷入口 |
| `/learning/progress` | learning/progress | 是 | 学习进度跟踪 |
| `/learning/notes` | learning/notes | 是 | 我的笔记（新建 / 编辑 / 删除） |
| `/learning/collections` | learning/collections | 是 | 我的收藏夹与收录资料 |
| `/user/profile` | user/profile | 是 | 个人中心 |
| `/user/settings` | user/settings | 是 | 资料设置与修改密码 |

### 4.2 账号页

| 路径 | 页面 | 说明 |
| ---- | ---- | ---- |
| `/auth/login` | auth/login | 登录 |
| `/auth/register` | auth/register | 注册 |

### 4.3 后台（AdminLayout，登录 + 管理员）

| 路径 | 页面 | 说明 |
| ---- | ---- | ---- |
| `/admin/dashboard` | admin/dashboard | 工作台统计与最近资料 |
| `/admin/users` | admin/users | 用户管理：封禁 / 解禁 |
| `/admin/materials` | admin/materials | 资料管理：精选 / 下架 / 删除 |
| `/admin/categories` | admin/categories | 分类管理：增删改、子分类 |
| `/admin/comments` | admin/comments | 评论管理：删除 |

### 4.4 异常页

| 路径 | 页面 | 说明 |
| ---- | ---- | ---- |
| `/404` | error/404 | 页面不存在；未匹配路由重定向至此 |

## 5. 状态管理

### 5.1 user store

- 状态：`accessToken`、`refreshToken`、`userInfo`；
- 动作：`login`、`register`、`fetchProfile`、`logout`、`setTokens`；
- 计算属性：`isLoggedIn`、`isAdmin`、`nickname`、`avatar`、`role`；
- 持久化：`pinia-plugin-persistedstate`，Key 为 `ai-learning-user`，刷新页面保持登录态。

### 5.2 app store

- 后台侧边栏折叠状态、主题；提供折叠切换方法。

### 5.3 material store

- 缓存分类树、热门标签，避免重复请求；提供强制刷新与清理缓存。

## 6. 接口封装

### 6.1 请求实例（request.ts）

- `baseURL` 读取环境变量 `VITE_API_BASE_URL`；
- 请求拦截：自动携带 `Authorization: Bearer <token>`，开启 NProgress；
- 响应拦截：
  - `code === 0` 直接返回 `data`；
  - 业务错误弹出提示并 reject；
  - `401` 清除登录态并跳转登录；`403 / 429` 分别提示权限不足与频繁请求；
  - 网络异常统一提示。

### 6.2 接口模块

| 模块 | 内容 |
| ---- | ---- |
| `auth.ts` | 登录、注册、刷新、登出、资料、密码、统计 |
| `material.ts` | 分类、标签、资料列表 / 详情 / 搜索 / 增改删 / 点赞 |
| `learning.ts` | 评论、笔记、收藏夹、学习进度 |
| `admin.ts` | 工作台、用户、资料、评论后台管理 |

每个模块均导出对应的 TS 类型（`Material / Category / Tag / CommentItem / NoteItem / CollectionItem / ProgressItem` 等）。

## 7. 组件设计

| 组件 | 职责 |
| ---- | ---- |
| `BaseHeader` | 前台导航、搜索、用户下拉 |
| `BaseFooter` | 页脚链接与版权 |
| `MaterialCard` | 资料卡片：封面、标题、标签、评分、浏览、作者 |
| `MaterialGrid` | 卡片网格布局，骨架屏与空态 |
| `BaseEmpty` | 空数据占位 |
| `BasePagination` | 分页封装，统一布局与条数 |
| `RatingStars` | 评分星级展示 |
| `CommentList` | 评论列表、楼中楼回复、发表评论 |
| `AdminSidebar` | 后台菜单与折叠 |
| `AdminHeader` | 后台顶栏、面包屑、用户操作 |

## 8. 路由与权限守卫

- 全局前置守卫：设置页面标题、开启进度条；
- `requiresAuth`：未登录跳转 `/auth/login`，并记录回跳地址；
- `requiresAdmin`：非管理员跳转 404；
- 路由懒加载：页面组件动态 `import`，按路由分包；
- 后置守卫关闭进度条，回到顶部。

## 9. 构建与优化

- 手动分包：`vue`、`element`、`echarts` 独立 chunk；
- 路由级代码分割，首屏只加载必要资源；
- Element Plus 组件按需自动注册（unplugin-vue-components）；
- 生产环境关闭 sourcemap，控制单包体积告警阈值；
- 静态资源（favicon）置于 `public/`。

## 10. 环境配置

| 变量 | 说明 |
| ---- | ---- |
| `VITE_API_BASE_URL` | 接口基础路径，开发 `/api/v1`，生产按部署配置 |

- 开发环境通过 Vite 代理 `/api`、`/uploads` 到后端 `http://localhost:3000`，规避跨域；
- 生产构建产物位于 `dist/`，可部署到 Nginx 或静态托管。

## 11. 后续迭代

- 接入 ECharts 学习数据可视化看板；
- 笔记编辑器升级为富文本 / Markdown 编辑器；
- 资料收藏与点赞状态在列表页实时同步；
- 补充前端单元测试与端到端测试；
- 主题定制与暗色模式。
