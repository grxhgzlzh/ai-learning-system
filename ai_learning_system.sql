-- =====================================================================
-- AI 学习资料管理系统 · 数据库脚本（MySQL 8.0）
-- 字符集：utf8mb4 / utf8mb4_unicode_ci
-- 包含：10 张业务表 + 2 个视图 + 1 个存储过程 + 2 个触发器 + 演示数据
-- 使用方式：
--   mysql -uroot -p < ai_learning_system.sql
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `ai_learning_system`
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ai_learning_system`;

-- ---------------------------------------------------------------------
-- 1. 用户表
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user` (
  `user_id`        INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username`       VARCHAR(50)  NOT NULL COMMENT '用户名',
  `password_hash`  VARCHAR(255) NOT NULL COMMENT '密码哈希（bcrypt）',
  `email`          VARCHAR(100) NOT NULL COMMENT '邮箱',
  `nickname`       VARCHAR(50)  NOT NULL COMMENT '昵称',
  `avatar_url`     VARCHAR(255) DEFAULT NULL COMMENT '头像URL',
  `bio`            VARCHAR(500) DEFAULT NULL COMMENT '个人简介',
  `user_role`      ENUM('student','teacher','admin') NOT NULL DEFAULT 'student' COMMENT '角色：student-学生 teacher-教师 admin-管理员',
  `status`         TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-正常 0-禁用',
  `create_time`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uk_username` (`username`),
  UNIQUE KEY `uk_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ---------------------------------------------------------------------
-- 2. 分类表（自关联，支持父子层级）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `category`;
CREATE TABLE `category` (
  `category_id`    INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `category_name`  VARCHAR(100) NOT NULL COMMENT '分类名称',
  `parent_id`     INT UNSIGNED DEFAULT NULL COMMENT '父分类ID',
  `description`    VARCHAR(500) DEFAULT NULL COMMENT '分类描述',
  `sort_order`     INT          NOT NULL DEFAULT 0 COMMENT '排序权重',
  `icon_url`       VARCHAR(255) DEFAULT NULL COMMENT '分类图标',
  `status`         TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-启用 0-禁用',
  `create_time`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`category_id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='分类表';

-- ---------------------------------------------------------------------
-- 3. 学习资料表
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `material`;
CREATE TABLE `material` (
  `material_id`     INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '资料ID',
  `title`           VARCHAR(200) NOT NULL COMMENT '标题',
  `description`     TEXT         COMMENT '简介描述',
  `material_type`   ENUM('course','book','paper','video','article','tutorial','dataset','tool') NOT NULL COMMENT '资料类型',
  `author`          VARCHAR(100) DEFAULT NULL COMMENT '作者',
  `publisher`       VARCHAR(100) DEFAULT NULL COMMENT '出版社/机构',
  `source_url`      VARCHAR(500) DEFAULT NULL COMMENT '来源链接',
  `file_url`        VARCHAR(500) DEFAULT NULL COMMENT '文件链接',
  `cover_image_url` VARCHAR(500) DEFAULT NULL COMMENT '封面图链接',
  `difficulty`      ENUM('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner' COMMENT '难度',
  `duration_minutes` INT UNSIGNED DEFAULT NULL COMMENT '学习时长（分钟）',
  `publish_date`    DATE         DEFAULT NULL COMMENT '发布日期',
  `language`       VARCHAR(20)  NOT NULL DEFAULT '中文' COMMENT '语言',
  `category_id`    INT UNSIGNED NOT NULL COMMENT '所属分类ID',
  `uploader_id`     INT UNSIGNED NOT NULL COMMENT '上传者ID',
  `view_count`      INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览量',
  `download_count`  INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '下载量',
  `like_count`      INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  `avg_rating`      DECIMAL(2,1) NOT NULL DEFAULT 0.0 COMMENT '平均评分',
  `rating_count`    INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '评分人数',
  `status`          TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-正常 0-下架',
  `is_featured`     TINYINT      NOT NULL DEFAULT 0 COMMENT '是否精选：1-是 0-否',
  `create_time`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`material_id`),
  KEY `idx_category_id` (`category_id`),
  KEY `idx_uploader_id` (`uploader_id`),
  KEY `idx_material_type` (`material_type`),
  KEY `idx_status_featured` (`status`, `is_featured`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学习资料表';

-- ---------------------------------------------------------------------
-- 4. 标签表
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `tag`;
CREATE TABLE `tag` (
  `tag_id`      INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '标签ID',
  `tag_name`    VARCHAR(50)  NOT NULL COMMENT '标签名称',
  `tag_color`   VARCHAR(20)  NOT NULL DEFAULT '#3b82f6' COMMENT '标签颜色',
  `use_count`   INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '被使用次数',
  `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`tag_id`),
  UNIQUE KEY `uk_tag_name` (`tag_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='标签表';

-- ---------------------------------------------------------------------
-- 5. 资料-标签关联表（多对多）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `material_tag`;
CREATE TABLE `material_tag` (
  `material_id` INT UNSIGNED NOT NULL COMMENT '资料ID',
  `tag_id`      INT UNSIGNED NOT NULL COMMENT '标签ID',
  `create_time` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '关联时间',
  PRIMARY KEY (`material_id`, `tag_id`),
  KEY `idx_tag_id` (`tag_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='资料标签关联表';

-- ---------------------------------------------------------------------
-- 6. 学习进度表（用户 × 资料，联合主键）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `learning_progress`;
CREATE TABLE `learning_progress` (
  `user_id`            INT UNSIGNED NOT NULL COMMENT '用户ID',
  `material_id`       INT UNSIGNED NOT NULL COMMENT '资料ID',
  `progress_status`    ENUM('not_started','in_progress','completed','paused') NOT NULL DEFAULT 'not_started' COMMENT '学习状态',
  `progress_percent`  TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '学习进度百分比',
  `total_study_minutes` INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '累计学习分钟数',
  `last_study_time`   DATETIME     DEFAULT NULL COMMENT '最近学习时间',
  `start_time`        DATETIME     DEFAULT NULL COMMENT '开始学习时间',
  `complete_time`      DATETIME     DEFAULT NULL COMMENT '完成时间',
  `create_time`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`user_id`, `material_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学习进度表';

-- ---------------------------------------------------------------------
-- 7. 学习笔记表
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `note`;
CREATE TABLE `note` (
  `note_id`     INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '笔记ID',
  `user_id`     INT UNSIGNED NOT NULL COMMENT '作者ID',
  `material_id` INT UNSIGNED NOT NULL COMMENT '关联资料ID',
  `title`       VARCHAR(200) NOT NULL COMMENT '笔记标题',
  `content`     TEXT         NOT NULL COMMENT '笔记内容',
  `is_public`    TINYINT      NOT NULL DEFAULT 0 COMMENT '是否公开：1-公开 0-私有',
  `like_count`   INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  `create_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`note_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_material_id` (`material_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='学习笔记表';

-- ---------------------------------------------------------------------
-- 8. 收藏夹表
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `collection`;
CREATE TABLE `collection` (
  `collection_id`  INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏夹ID',
  `user_id`        INT UNSIGNED NOT NULL COMMENT '所属用户ID',
  `collection_name` VARCHAR(100) NOT NULL COMMENT '收藏夹名称',
  `description`    VARCHAR(500) DEFAULT NULL COMMENT '收藏夹描述',
  `cover_url`      VARCHAR(500) DEFAULT NULL COMMENT '封面图链接',
  `is_public`      TINYINT      NOT NULL DEFAULT 0 COMMENT '是否公开：1-公开 0-私有',
  `item_count`     INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '收藏资料数量',
  `create_time`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`collection_id`),
  KEY `idx_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏夹表';

-- ---------------------------------------------------------------------
-- 9. 收藏夹-资料关联表（多对多）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `collection_material`;
CREATE TABLE `collection_material` (
  `collection_id` INT UNSIGNED NOT NULL COMMENT '收藏夹ID',
  `material_id`  INT UNSIGNED NOT NULL COMMENT '资料ID',
  `add_time`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '加入时间',
  PRIMARY KEY (`collection_id`, `material_id`),
  KEY `idx_material_id` (`material_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏夹资料关联表';

-- ---------------------------------------------------------------------
-- 10. 评论表（自关联，支持楼中楼回复）
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS `comment`;
CREATE TABLE `comment` (
  `comment_id`       INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `user_id`          INT UNSIGNED NOT NULL COMMENT '评论用户ID',
  `material_id`      INT UNSIGNED NOT NULL COMMENT '资料ID',
  `content`          TEXT         NOT NULL COMMENT '评论内容',
  `rating`           TINYINT UNSIGNED DEFAULT NULL COMMENT '评分 1-5',
  `parent_comment_id` INT UNSIGNED DEFAULT NULL COMMENT '父评论ID',
  `like_count`       INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '点赞数',
  `status`           TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-正常 0-已删除',
  `create_time`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time`      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`comment_id`),
  KEY `idx_material_id` (`material_id`),
  KEY `idx_parent_id` (`parent_comment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='评论表';

-- ---------------------------------------------------------------------
-- 视图 1：资料详情视图（含分类与上传者信息）
-- ---------------------------------------------------------------------
DROP VIEW IF EXISTS `v_material_detail`;
CREATE VIEW `v_material_detail` AS
SELECT
  m.`material_id`,
  m.`title`,
  m.`description`,
  m.`material_type`,
  m.`author`,
  m.`publisher`,
  m.`cover_image_url`,
  m.`difficulty`,
  m.`duration_minutes`,
  m.`language`,
  m.`view_count`,
  m.`like_count`,
  m.`avg_rating`,
  m.`rating_count`,
  m.`is_featured`,
  m.`create_time`,
  c.`category_name`,
  u.`nickname` AS `uploader_nickname`,
  u.`avatar_url` AS `uploader_avatar`
FROM `material` m
LEFT JOIN `category` c ON m.`category_id` = c.`category_id`
LEFT JOIN `user` u ON m.`uploader_id` = u.`user_id`
WHERE m.`status` = 1;

-- ---------------------------------------------------------------------
-- 视图 2：用户学习统计视图
-- ---------------------------------------------------------------------
DROP VIEW IF EXISTS `v_user_learning_stats`;
CREATE VIEW `v_user_learning_stats` AS
SELECT
  p.`user_id`,
  COUNT(*) AS `total_materials`,
  SUM(CASE WHEN p.`progress_status` = 'completed' THEN 1 ELSE 0 END) AS `completed_count`,
  SUM(CASE WHEN p.`progress_status` = 'in_progress' THEN 1 ELSE 0 END) AS `in_progress_count`,
  COALESCE(SUM(p.`total_study_minutes`), 0) AS `total_study_minutes`
FROM `learning_progress` p
GROUP BY p.`user_id`;

-- ---------------------------------------------------------------------
-- 存储过程：根据评论重新计算资料平均评分与评分人数
-- ---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS `sp_update_material_rating`;
DELIMITER //
CREATE PROCEDURE `sp_update_material_rating`(IN p_material_id INT UNSIGNED)
BEGIN
  UPDATE `material` m
  LEFT JOIN (
    SELECT
      `material_id`,
      AVG(`rating`) AS `avg_rating`,
      COUNT(`rating`) AS `rating_count`
    FROM `comment`
    WHERE `status` = 1 AND `rating` IS NOT NULL
    GROUP BY `material_id`
  ) r ON m.`material_id` = r.`material_id`
  SET
    m.`avg_rating`   = COALESCE(ROUND(r.`avg_rating`, 1), 0.0),
    m.`rating_count` = COALESCE(r.`rating_count`, 0)
  WHERE m.`material_id` = p_material_id;
END //
DELIMITER ;

-- ---------------------------------------------------------------------
-- 触发器：评论新增 / 更新后自动刷新资料评分
-- ---------------------------------------------------------------------
DROP TRIGGER IF EXISTS `tr_comment_after_insert`;
DELIMITER //
CREATE TRIGGER `tr_comment_after_insert`
AFTER INSERT ON `comment`
FOR EACH ROW
BEGIN
  CALL `sp_update_material_rating`(NEW.`material_id`);
END //
DELIMITER ;

DROP TRIGGER IF EXISTS `tr_comment_after_update`;
DELIMITER //
CREATE TRIGGER `tr_comment_after_update`
AFTER UPDATE ON `comment`
FOR EACH ROW
BEGIN
  CALL `sp_update_material_rating`(NEW.`material_id`);
END //
DELIMITER ;

-- =====================================================================
-- 演示数据（内置账号密码均为 123456）
-- =====================================================================
-- 密码哈希：bcrypt(10)("123456")
INSERT INTO `user` (`username`, `password_hash`, `email`, `nickname`, `bio`, `user_role`, `status`) VALUES
('admin',    '$2a$10$xwHFFK4NXBxKPBAXsZN25uH//BF6Ri40moO4qVeJgcvUC2kn1wRtO', 'admin@ai-learning.com',    '系统管理员', '平台管理员',       'admin',    1),
('zhangwei', '$2a$10$xwHFFK4NXBxKPBAXsZN25uH//BF6Ri40moO4qVeJgcvUC2kn1wRtO', 'zhangwei@ai-learning.com',  '张伟老师',   'AI 课程主讲教师',  'teacher',  1),
('liming',   '$2a$10$xwHFFK4NXBxKPBAXsZN25uH//BF6Ri40moO4qVeJgcvUC2kn1wRtO', 'liming@ai-learning.com',    '李明',       '正在学习机器学习', 'student',  1),
('wangfang', '$2a$10$xwHFFK4NXBxKPBAXsZN25uH//BF6Ri40moO4qVeJgcvUC2kn1wRtO', 'wangfang@ai-learning.com',  '王芳',       '前端方向学习者',   'student',  1),
('chenhao',  '$2a$10$xwHFFK4NXBxKPBAXsZN25uH//BF6Ri40moO4qVeJgcvUC2kn1wRtO', 'chenhao@ai-learning.com',   '陈昊',       '数据分析爱好者',   'student',  1);

INSERT INTO `category` (`category_name`, `parent_id`, `description`, `sort_order`, `icon_url`, `status`) VALUES
('人工智能',     NULL, 'AI 基础、机器学习、深度学习', 1, '🤖', 1),
('编程语言',     NULL, 'Python / Java / JavaScript 等', 2, '💻', 1),
('算法与数据结构', NULL, '经典算法、刷题、竞赛', 3, '🧮', 1),
('数据库',       NULL, 'MySQL / Redis / 数据建模', 4, '🗄️', 1),
('前端开发',     NULL, 'HTML / CSS / Vue / React', 5, '🎨', 1),
('工具与资源',   NULL, '开发工具、学习网站、数据集', 6, '🧰', 1);

INSERT INTO `tag` (`tag_name`, `tag_color`, `use_count`) VALUES
('入门',     '#22c55e', 0),
('实战',     '#3b82f6', 0),
('面试',     '#f59e0b', 0),
('视频课',   '#8b5cf6', 0),
('电子书',   '#ec4899', 0),
('开源项目', '#14b8a6', 0);

INSERT INTO `material`
(`title`, `description`, `material_type`, `author`, `difficulty`, `duration_minutes`, `language`, `category_id`, `uploader_id`, `view_count`, `like_count`, `avg_rating`, `rating_count`, `status`, `is_featured`) VALUES
('《机器学习》（周志华）入门导读', '系统讲解机器学习基础概念、监督学习、无监督学习与模型评估，适合零基础读者建立知识框架。', 'book', '周志华', 'beginner', 1200, '中文', 1, 2, 1286, 342, 4.7, 128, 1, 1),
('Python 数据分析实战 30 讲', '从 Pandas、NumPy 到可视化，结合真实数据集完成清洗、统计分析与图表输出。', 'course', '张伟老师', 'intermediate', 900, '中文', 2, 2, 2154, 518, 4.8, 203, 1, 1),
('LeetCode 高频算法题精讲（上）', '数组、链表、栈、队列与双指针专题，覆盖面试高频题型与常见写法模板。', 'article', '陈昊', 'intermediate', 480, '中文', 3, 5, 1733, 426, 4.5, 96, 1, 0),
('MySQL 从零到入门：表设计与索引', '讲解关系型数据库表结构设计、字段类型选择、主键外键、索引原理与常见优化手段。', 'tutorial', '李明', 'beginner', 600, '中文', 4, 3, 986, 217, 4.4, 74, 1, 0),
('Vue3 + Element Plus 后台管理系统实战', '从零搭建前后端分离后台项目，涵盖路由、状态管理、权限控制与接口联调。', 'video', '王芳', 'intermediate', 1500, '中文', 5, 4, 2641, 632, 4.9, 261, 1, 1),
('常用 AI 开发工具与数据集合集', '整理学习 AI 过程中常用的开发工具、公开数据集与在线练习平台。', 'dataset', '张伟老师', 'beginner', 120, '中文', 6, 2, 764, 158, 4.3, 52, 1, 0);

INSERT INTO `material_tag` (`material_id`, `tag_id`) VALUES
(1, 1), (1, 5),
(2, 2), (2, 4),
(3, 3), (3, 2),
(4, 1),
(5, 2), (5, 4), (5, 6),
(6, 1), (6, 6);

INSERT INTO `note` (`user_id`, `material_id`, `title`, `content`, `is_public`, `like_count`) VALUES
(3, 1, '监督学习与无监督学习区别整理', '监督学习需要标注标签，用于分类与回归；无监督学习从数据本身找结构，如聚类、降维。下周补充模型评估指标部分。', 1, 12),
(3, 2, 'Pandas 常用方法速记', 'read_csv / head / describe / groupby / merge / fillna / dropna，练习时多注意缺失值与类型转换问题。', 0, 5);

INSERT INTO `collection` (`user_id`, `collection_name`, `description`, `is_public`, `item_count`) VALUES
(4, '前端进阶收藏', '后台开发方向相关资料', 1, 3);

INSERT INTO `collection_material` (`collection_id`, `material_id`) VALUES
(1, 1), (1, 2), (1, 5);

INSERT INTO `comment` (`user_id`, `material_id`, `content`, `rating`, `parent_comment_id`, `like_count`, `status`) VALUES
(3, 1, '讲解很系统，适合打基础，配合课后习题效果更好。', 5, NULL, 23, 1),
(4, 5, '实战项目完整，路由和权限部分讲得很清楚，跟着做了一遍。', 5, NULL, 41, 1),
(5, 2, '案例贴近真实工作场景，Pandas 部分可以再补充一些缺失值处理案例。', 4, NULL, 12, 1);

INSERT INTO `learning_progress` (`user_id`, `material_id`, `progress_status`, `progress_percent`, `total_study_minutes`, `start_time`, `last_study_time`) VALUES
(3, 1, 'in_progress', 60, 320, NOW(), NOW()),
(3, 2, 'completed', 100, 540, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;
-- ============================ 脚本结束 ============================
