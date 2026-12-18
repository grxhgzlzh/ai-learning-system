# 后端架构方案

## 1. 概述

后端采用 **分层架构**（路由层 → 中间件层 → 业务服务层 → 数据模型层 → 数据库），基于 Express + Sequelize 构建，职责清晰、便于测试与扩展。核心能力包括：用户鉴权与权限控制、资料与分类 / 标签管理、学习进度跟踪、笔记与收藏夹、评论评分、后台管理、文件上传、缓存与日志。

## 2. 技术选型

| 关注点 | 选型 | 说明 |
| ------ | ---- | ---- |
| Web 框架 | Express 4 | 生态成熟、中间件机制灵活 |
| ORM | Sequelize 6 | 模型定义、关联、连接池、迁移友好 |
| 数据库 | MySQL 8.0 | 关系型存储，utf8mb4 字符集 |
| 缓存 | ioredis 5 | 热点数据缓存、登出 Token 黑名单 |
| 鉴权 | jsonwebtoken 9 | 访问 / 刷新双 Token |
| 密码 | bcryptjs | 加盐哈希，避免明文存储 |
| 参数校验 | Joi 17 | 集中式 Schema 校验 |
| 限流 | express-rate-limit 7 | 接口防爆破与刷接口 |
| 安全头 | helmet 7 | 基础安全响应头 |
| 上传 | multer 1 | 磁盘存储，文件类型 / 大小校验 |
| 日志 | winston 3 | 文件 + 控制台分级日志 |
| 配置 | dotenv 16 | 环境变量隔离多环境 |

## 3. 分层结构

```
src/
├── config/        # 环境配置、数据库连接实例
├── models/       # Sequelize 模型 + 表关联定义
├── services/     # 业务逻辑（Auth/User/Category/Material/Tag/Note/Collection/Comment/Progress）
├── routes/       # 路由声明，绑定中间件与服务方法
├── middleware/   # authenticate / requireRole / validate / pagination / rateLimiter / errorHandler
├── validators/   # Joi Schema（auth / material / user）
├── cache/        # Redis 单例、缓存 Key 与 TTL 常量
├── utils/        # 错误类型、统一响应、日志、密码、Token、文件工具
├── app.js        # 应用装配：中间件、路由、错误处理
└── server.js     # 启动入口：连接数据库并监听端口
```

请求流转：

1. 进入 Express，依次经过 helmet、CORS、解析中间件、访问日志；
2. 全局限流中间件按 IP 限流；
3. 命中业务路由，鉴权中间件校验 Token 与黑名单；
4. 校验中间件按 Schema 校验入参；
5. 服务层处理业务，调用模型读写数据库；
6. 统一响应格式返回；异常由错误处理中间件转换为标准错误码。

## 4. 鉴权与权限设计

### 4.1 双 Token 机制

- **Access Token**：短期有效（默认 2h），用于接口鉴权；
- **Refresh Token**：长期有效（默认 7d），用于换取新的 Access Token；
- 登录 / 注册成功后同时签发两个 Token 返回前端持久化。

### 4.2 登出黑名单

- 登出时将当前 Access Token 的 `jti` 写入 Redis 黑名单，TTL 与 Token 有效期一致；
- 鉴权中间件在验签后先查询黑名单，命中则返回 `40101 Token 已失效`；
- Redis 不可用时黑名单查询容错降级，不阻断主流程。

### 4.3 角色权限

- 角色：`student`（学生）、`teacher`（教师）、`admin`（管理员）；
- `authenticate`：校验登录态并回填 `req.user`；
- `requireRole(...roles)`：校验角色，不满足返回 `40301 权限不足`；
- 后台管理路由统一挂载鉴权 + 管理员校验。

## 5. 安全设计

- **密码存储**：bcrypt 加盐哈希（10 轮），数据库不存明文；
- **参数校验**：所有写接口经过 Joi Schema 校验，非法参数返回 `40001`；
- **SQL 注入防护**：统一通过 Sequelize 参数化查询，不拼接原生 SQL；
- **CORS**：白名单来源配置，避免跨域滥用；
- **安全响应头**：helmet 隐藏版本信息、限制资源策略；
- **接口限流**：全局 15 分钟 200 次；认证接口 10 分钟 20 次，防止暴力破解；
- **越权控制**：资料 / 笔记 / 收藏夹修改删除前校验归属；管理员操作单独鉴权。

## 6. 缓存设计

- Redis 为**可选依赖**：连接失败不阻断服务启动，缓存读不到直接回源数据库；
- Key 命名规范：`模块:业务:标识`，如 `material:detail:12`、`auth:blacklist:<jti>`；
- 统一提供 `getCache / setCache / delCache` 容错方法；
- 预留 TTL 常量：短 60s、中 5min、长 30min、一天 24h；
- 热点资料、精选列表、分类树、热门标签可接入缓存，写操作后主动失效。

## 7. 错误处理与响应规范

### 7.1 统一响应

成功：

```json
{ "code": 0, "message": "success", "data": {}, "timestamp": 1734567890000 }
```

分页：`data: { list, total, page, pageSize, totalPages }`

### 7.2 错误码

| 错误码 | 含义 | HTTP 状态 |
| ------ | ---- | ---- |
| 0 | 成功 | 200 |
| 40001 | 参数校验失败 | 400 |
| 40101 | 未登录 / Token 失效 | 401 |
| 40301 | 权限不足 | 403 |
| 40401 | 资源不存在 | 404 |
| 40901 | 资源已存在 / 冲突 | 409 |
| 42901 | 请求过于频繁 | 429 |
| 50001 | 服务器内部错误 | 500 |

### 7.3 错误分类

- 业务错误：`AppError` 及子类（校验 / 未授权 / 禁止 / 不存在 / 冲突）；
- ORM 唯一约束、字段校验错误由中间件转换为标准错误码；
- 未捕获异常记录日志后返回 `50001`；进程级 `unhandledRejection / uncaughtException` 兜底退出。

## 8. 文件上传

- 使用 multer 磁盘存储，按 `images` / `files` 分目录；
- 文件名由时间戳 + 随机串生成，避免覆盖与路径穿越；
- 图片与文档分别限制扩展名，单文件默认最大 10MB；
- 上传目录通过 Express 静态资源对外暴露，返回 `/uploads/...` 可访问 URL。

## 9. 数据库接入

- Sequelize 单例连接，连接池上限 10；
- 时区 `+08:00`，开发环境打印 SQL 日志，生产关闭；
- 开发阶段可使用模型 `sync` 建表；生产环境以 `ai_learning_system.sql` 迁移脚本为准；
- 关联关系在 `models/index.js` 集中定义，模型表名与 SQL 脚本保持一致。

## 10. 脚本与部署

| 命令 | 作用 |
| ---- | ---- |
| `npm run db:init` | 连接 MySQL，建库并同步表结构 |
| `npm run db:seed` | 幂等写入演示数据 |
| `npm run dev` | nodemon 热重启开发 |
| `npm start` | 生产环境启动 |

- 提供 `Dockerfile` 与 `docker-compose.yml`，编排 MySQL 8.0、Redis 7 与后端服务；
- 环境变量通过 `.env` 配置，模板见 `.env.example`。

## 11. 可扩展方向

- 引入 Redis 缓存热点资料与分类树，写后主动失效；
- 点赞 / 收藏引入关联表记录用户行为，支持取消与去重；
- 接入消息队列处理评论通知、邮件推送；
- 补充单元测试（Jest）与接口自动化测试；
- 资料全文检索可迁移至 Elasticsearch / MySQL 全文索引。
