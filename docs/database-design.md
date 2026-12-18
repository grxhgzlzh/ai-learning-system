# 数据库设计报告

## 1. 设计概述

数据库面向 AI 学习资料管理系统，存储用户、分类、资料、标签、学习进度、笔记、收藏夹、评论等核心业务数据。采用 MySQL 8.0，字符集 `utf8mb4`，排序规则 `utf8mb4_unicode_ci`，支持中文与 Emoji 存储。

- 库名：`ai_learning_system`
- 存储引擎：InnoDB（事务、外键、行锁）
- 时间字段：`create_time` / `update_time`，默认当前时间，更新时间自动刷新
- 命名规范：蛇形命名，主键 `表名_id`，状态字段使用 `TINYINT` 0/1

## 2. 表清单

| 序号 | 表名 | 说明 |
| ---- | ---- | ---- |
| 1 | `user` | 用户表（学生 / 教师 / 管理员） |
| 2 | `category` | 分类表（自关联父子层级） |
| 3 | `material` | 学习资料表 |
| 4 | `tag` | 标签表 |
| 5 | `material_tag` | 资料 - 标签多对多关联表 |
| 6 | `learning_progress` | 学习进度表（用户 × 资料，联合主键） |
| 7 | `note` | 学习笔记表 |
| 8 | `collection` | 收藏夹表 |
| 9 | `collection_material` | 收藏夹 - 资料多对多关联表 |
| 10 | `comment` | 评论表（自关联楼中楼回复） |

## 3. 表结构说明

### 3.1 user 用户表

| 字段 | 类型 | 约束 | 说明 |
| ---- | ---- | ---- | ---- |
| `user_id` | INT UNSIGNED | PK, AI | 用户 ID |
| `username` | VARCHAR(50) | 唯一, 非空 | 登录用户名 |
| `password_hash` | VARCHAR(255) | 非空 | bcrypt 密码哈希 |
| `email` | VARCHAR(100) | 唯一, 非空 | 邮箱 |
| `nickname` | VARCHAR(50) | 非空 | 昵称 |
| `avatar_url` | VARCHAR(255) | 可空 | 头像 URL |
| `bio` | VARCHAR(500) | 可空 | 个人简介 |
| `user_role` | ENUM | 默认 `student` | 角色：student / teacher / admin |
| `status` | TINYINT | 默认 1 | 1 正常，0 禁用 |
| `create_time` | DATETIME | 默认当前时间 | 创建时间 |
| `update_time` | DATETIME | 自动更新 | 更新时间 |

### 3.2 category 分类表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `category_id` | INT UNSIGNED | 主键，自增 |
| `category_name` | VARCHAR(100) | 分类名称 |
| `parent_id` | INT UNSIGNED | 父分类 ID，自关联，可空 |
| `description` | VARCHAR(500) | 分类描述 |
| `sort_order` | INT | 排序权重，默认 0 |
| `icon_url` | VARCHAR(255) | 分类图标 |
| `status` | TINYINT | 1 启用，0 禁用 |
| `create_time` | DATETIME | 创建时间 |

### 3.3 material 学习资料表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `material_id` | INT UNSIGNED | 主键，自增 |
| `title` | VARCHAR(200) | 标题 |
| `description` | TEXT | 简介描述 |
| `material_type` | ENUM | course / book / paper / video / article / tutorial / dataset / tool |
| `author` | VARCHAR(100) | 作者 |
| `publisher` | VARCHAR(100) | 出版社 / 机构 |
| `source_url` | VARCHAR(500) | 来源链接 |
| `file_url` | VARCHAR(500) | 文件链接 |
| `cover_image_url` | VARCHAR(500) | 封面图链接 |
| `difficulty` | ENUM | beginner / intermediate / advanced |
| `duration_minutes` | INT UNSIGNED | 学习时长（分钟） |
| `publish_date` | DATE | 发布日期 |
| `language` | VARCHAR(20) | 语言，默认中文 |
| `category_id` | INT UNSIGNED | 所属分类 |
| `uploader_id` | INT UNSIGNED | 上传者 |
| `view_count` | INT UNSIGNED | 浏览量 |
| `download_count` | INT UNSIGNED | 下载量 |
| `like_count` | INT UNSIGNED | 点赞数 |
| `avg_rating` | DECIMAL(2,1) | 平均评分 |
| `rating_count` | INT UNSIGNED | 评分人数 |
| `status` | TINYINT | 1 正常，0 下架 |
| `is_featured` | TINYINT | 1 精选，0 否 |
| `create_time` / `update_time` | DATETIME | 时间戳 |

### 3.4 tag 标签表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `tag_id` | INT UNSIGNED | 主键，自增 |
| `tag_name` | VARCHAR(50) | 标签名称，唯一 |
| `tag_color` | VARCHAR(20) | 标签颜色，默认 `#3b82f6` |
| `use_count` | INT UNSIGNED | 被使用次数 |
| `create_time` | DATETIME | 创建时间 |

### 3.5 material_tag 关联表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `material_id` | INT UNSIGNED | 资料 ID，联合主键 |
| `tag_id` | INT UNSIGNED | 标签 ID，联合主键 |
| `create_time` | DATETIME | 关联时间 |

### 3.6 learning_progress 学习进度表

联合主键 `(user_id, material_id)`，记录每个用户对每份资料的学习情况。

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `user_id` | INT UNSIGNED | 用户 ID，联合主键 |
| `material_id` | INT UNSIGNED | 资料 ID，联合主键 |
| `progress_status` | ENUM | not_started / in_progress / completed / paused |
| `progress_percent` | TINYINT UNSIGNED | 进度百分比 0-100 |
| `total_study_minutes` | INT UNSIGNED | 累计学习分钟数 |
| `last_study_time` | DATETIME | 最近学习时间 |
| `start_time` | DATETIME | 开始学习时间 |
| `complete_time` | DATETIME | 完成时间 |
| `create_time` / `update_time` | DATETIME | 时间戳 |

### 3.7 note 笔记表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `note_id` | INT UNSIGNED | 主键，自增 |
| `user_id` | INT UNSIGNED | 作者 |
| `material_id` | INT UNSIGNED | 关联资料 |
| `title` | VARCHAR(200) | 笔记标题 |
| `content` | TEXT | 笔记内容 |
| `is_public` | TINYINT | 1 公开，0 私有 |
| `like_count` | INT UNSIGNED | 点赞数 |
| `create_time` / `update_time` | DATETIME | 时间戳 |

### 3.8 collection 收藏夹表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `collection_id` | INT UNSIGNED | 主键，自增 |
| `user_id` | INT UNSIGNED | 所属用户 |
| `collection_name` | VARCHAR(100) | 收藏夹名称 |
| `description` | VARCHAR(500) | 描述 |
| `cover_url` | VARCHAR(500) | 封面图 |
| `is_public` | TINYINT | 1 公开，0 私有 |
| `item_count` | INT UNSIGNED | 收录资料数量 |
| `create_time` / `update_time` | DATETIME | 时间戳 |

### 3.9 collection_material 关联表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `collection_id` | INT UNSIGNED | 收藏夹 ID，联合主键 |
| `material_id` | INT UNSIGNED | 资料 ID，联合主键 |
| `add_time` | DATETIME | 加入时间 |

### 3.10 comment 评论表

| 字段 | 类型 | 说明 |
| ---- | ---- | ---- |
| `comment_id` | INT UNSIGNED | 主键，自增 |
| `user_id` | INT UNSIGNED | 评论用户 |
| `material_id` | INT UNSIGNED | 资料 |
| `content` | TEXT | 评论内容 |
| `rating` | TINYINT UNSIGNED | 评分 1-5，可空 |
| `parent_comment_id` | INT UNSIGNED | 父评论 ID，自关联 |
| `like_count` | INT UNSIGNED | 点赞数 |
| `status` | TINYINT | 1 正常，0 已删除 |
| `create_time` / `update_time` | DATETIME | 时间戳 |

## 4. 实体关系（ER）

- **用户 — 资料**：一对多，一个用户可上传多份资料，资料归属一个上传者；
- **分类 — 资料**：一对多，一个分类下多份资料；
- **资料 — 标签**：多对多，通过 `material_tag` 关联；
- **用户 — 资料（学习进度）**：多对多，通过 `learning_progress` 记录进度；
- **用户 — 笔记**：一对多；笔记与资料多对一；
- **用户 — 收藏夹**：一对多；收藏夹与资料多对多，通过 `collection_material` 关联；
- **用户 — 评论**：一对多；评论与资料多对一；评论自关联形成楼中楼回复。

## 5. 视图

### 5.1 v_material_detail

资料详情视图：关联分类与上传者信息，仅返回上架资料，用于前台详情与列表展示。

### 5.2 v_user_learning_stats

用户学习统计视图：按用户聚合在学资料数、已完成数、学习中数量与累计学习分钟数。

## 6. 存储过程

### sp_update_material_rating(p_material_id)

根据该资料下状态正常且含评分的评论，重新计算并更新：

- `avg_rating`：平均评分（保留 1 位小数）；
- `rating_count`：评分人数；

无评分评论时回退为 0.0 / 0。

## 7. 触发器

| 触发器 | 时机 | 说明 |
| ------ | ---- | ---- |
| `tr_comment_after_insert` | 评论新增后 | 调用存储过程刷新资料评分 |
| `tr_comment_after_update` | 评论更新后 | 调用存储过程刷新资料评分 |

> 评论软删除（`status = 0`）后，评分统计自动排除已删除评论。

## 8. 索引设计

- 主键索引：各表主键；
- 唯一索引：`user.username`、`user.email`、`tag.tag_name`；
- 外键 / 关联索引：`material.category_id`、`material.uploader_id`、`material_tag.tag_id`、`note.user_id`、`note.material_id`、`collection.user_id`、`collection_material.material_id`、`comment.material_id`、`comment.parent_comment_id`；
- 组合索引：资料列表按 `(status, is_featured)` 过滤；
- 进度表联合主键天然支持按用户 + 资料快速定位。

## 9. 演示数据

脚本内置 5 个账号（密码均为 `123456`）：管理员 1 名、教师 1 名、学生 3 名；并写入分类、标签、6 份示例资料、标签关联、笔记、收藏夹、评论与学习进度，便于启动后直接演示各功能。

## 10. 设计约束与约定

- 状态类字段统一使用 `TINYINT` 0/1，避免布尔兼容问题；
- 金额 / 评分类小数使用 `DECIMAL`，避免浮点误差；
- 关联表不设独立自增主键，使用业务联合主键；
- 软删除优先：资料 / 评论下架或删除时更新状态，不物理清除数据；
- 生产环境表结构变更以本脚本为准，应用模型仅用于开发与运行时映射。
