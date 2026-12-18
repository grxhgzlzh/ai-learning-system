# AI 学习资料管理系统

一个前后端分离的 AI 学习资料收集、管理与分享平台。支持资料浏览 / 搜索 / 分类 / 标签、学习进度跟踪、笔记、收藏夹、评论评分，以及管理员后台内容与用户管理。

## 技术栈

### 前端（web/）
- **Vue 3.4** + **Vite 5** + **TypeScript 5**
- **Element Plus** 2.4 + @element-plus/icons-vue
- **Pinia** 2.1（pinia-plugin-persistedstate 持久化）
- **Vue Router 4**（路由懒加载 + 登录 / 权限守卫）
- **Axios** 封装统一请求 / 响应拦截
- **ECharts**、**dayjs**、**NProgress**、**SASS**

### 后端（server/）
- **Node.js 18+** + **Express 4**
- **Sequelize 6** + **MySQL 8.0**（mysql2 驱动）
- **ioredis** 缓存（Token 黑名单、热点数据）
- **JWT**（jsonwebtoken）双 Token 鉴权 + bcryptjs 密码哈希
- **Joi** 参数校验、**express-rate-limit** 限流、**helmet** 安全头、**multer** 文件上传
- **winston** 日志、**dotenv** 环境配置

### 数据存储
- MySQL 8.0：10 张业务表 + 2 个视图 + 1 个存储过程 + 2 个触发器
- Redis：缓存与登出 Token 黑名单

## 目录结构

```
ai-learning-system/
├── ai_learning_system.sql        # 数据库 DDL + 演示数据
├── docker-compose.yml             # MySQL / Redis / 后端一键编排
├── docs/                          # 项目方案文档
│   ├── architecture.md            # 后端架构方案
│   ├── frontend-plan.md            # 前端规划方案
│   └── database-design.md         # 数据库设计报告
├── server/                        # 后端服务
│   ├── src/
│   │   ├── config/                # 配置（数据库、环境变量）
│   │   ├── models/                # Sequelize 模型与关联
│   │   ├── services/              # 业务逻辑层
│   │   ├── routes/                 # 路由层
│   │   ├── middleware/             # 鉴权、校验、限流、分页、错误处理
│   │   ├── validators/             # Joi 校验 Schema
│   │   ├── cache/                  # Redis 单例与 Key 管理
│   │   ├── utils/                  # 错误、响应、日志、密码、Token、文件工具
│   │   ├── app.js                  # Express 应用装配
│   │   └── server.js               # 启动入口
│   ├── scripts/                   # 初始化 / 种子脚本
│   ├── Dockerfile
│   └── .env.example
└── web/                           # 前端应用
    ├── src/
    │   ├── api/                   # 接口封装与类型定义
    │   ├── store/                 # Pinia 状态
    │   ├── router/                # 路由与守卫
    │   ├── layouts/               # 前台 / 后台布局
    │   ├── components/            # 公共组件
    │   ├── views/                 # 页面
    │   ├── constants/             # 常量映射
    │   └── assets/styles/         # 全局样式
    └── vite.config.ts
```

## 快速启动

### 方式一：本地开发

1. 准备 MySQL 8.0 与 Redis（可选，未启动时代理层容错降级）。
2. 初始化数据库：

```bash
cd server
cp .env.example .env        # 按本地环境修改数据库 / Redis 连接
npm install
npm run db:init             # 建库建表
npm run db:seed             # 写入演示数据（幂等）
npm run dev                 # 启动后端，默认 http://localhost:3000
```

3. 启动前端：

```bash
cd web
npm install
npm run dev                 # 默认 http://localhost:5173
```

前端通过 Vite 代理将 `/api`、`/uploads` 转发到后端 `http://localhost:3000`。

### 方式二：Docker Compose

```bash
docker compose up -d
# 服务启动后访问 http://localhost:5173（如需前端容器，可基于 web/ 另行构建）
```

> 说明：compose 默认编排 MySQL、Redis 与后端服务；前端为静态构建产物，可部署到 Nginx 或任意静态托管。

## 演示账号

| 用户名    | 密码     | 角色   |
| --------- | ------- | ------ |
| admin     | 123456  | 管理员 |
| zhangwei  | 123456  | 教师   |
| liming    | 123456  | 学生   |
| wangfang  | 123456  | 学生   |
| chenhao   | 123456  | 学生   |

## 接口约定

- 统一前缀：`/api/v1`
- 成功响应：

```json
{ "code": 0, "message": "success", "data": {}, "timestamp": 1734567890000 }
```

- 分页数据：`data: { list, total, page, pageSize, totalPages }`
- 鉴权方式：请求头 `Authorization: Bearer <accessToken>`
- 主要错误码：`0 成功 / 40001 参数错误 / 40101 未登录或 Token 失效 / 40301 权限不足 / 40401 资源不存在 / 40901 资源冲突 / 42901 限流 / 50001 服务器错误`

## 功能模块

- **前台**：首页推荐、资料列表 / 筛选 / 搜索、分类导航、标签云、资料详情、评论评分、学习进度、学习笔记、收藏夹、个人中心、账号设置。
- **后台**：工作台统计、用户管理（封禁 / 解禁）、资料管理（精选 / 下架 / 删除）、分类管理、评论管理。

## 许可证

本项目仅用于学习与课程实践。
