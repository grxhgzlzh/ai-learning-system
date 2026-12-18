/**
 * 演示数据种子脚本（幂等：重复执行不会重复插入）
 *
 * 内置账号（密码均为 123456）：
 *   admin    管理员
 *   zhangwei 教师
 *   liming   学生
 *   wangfang 学生
 *   chenhao  学生
 *
 * 使用方式：
 *   npm run db:seed
 */
require('dotenv').config();
const { hashPassword } = require('../src/utils/password');
const {
  sequelize,
  User,
  Category,
  Tag,
  Material,
  MaterialTag,
  Note,
  Collection,
  CollectionMaterial,
  Comment,
  LearningProgress,
} = require('../src/models');
const logger = require('../src/utils/logger');

const DEFAULT_PASSWORD = '123456';

async function seedUsers() {
  const passwordHash = await hashPassword(DEFAULT_PASSWORD);
  const users = [
    { username: 'admin', email: 'admin@ai-learning.com', nickname: '系统管理员', user_role: 'admin', bio: '平台管理员' },
    { username: 'zhangwei', email: 'zhangwei@ai-learning.com', nickname: '张伟老师', user_role: 'teacher', bio: 'AI 课程主讲教师' },
    { username: 'liming', email: 'liming@ai-learning.com', nickname: '李明', user_role: 'student', bio: '正在学习机器学习' },
    { username: 'wangfang', email: 'wangfang@ai-learning.com', nickname: '王芳', user_role: 'student', bio: '前端方向学习者' },
    { username: 'chenhao', email: 'chenhao@ai-learning.com', nickname: '陈昊', user_role: 'student', bio: '数据分析爱好者' },
  ];

  const result = [];
  for (const u of users) {
    const [user] = await User.findOrCreate({
      where: { username: u.username },
      defaults: { ...u, password_hash: passwordHash },
    });
    result.push(user);
  }
  return result;
}

async function seedCategories() {
  const categories = [
    { category_name: '人工智能', description: 'AI 基础、机器学习、深度学习', sort_order: 1, icon_url: '🤖' },
    { category_name: '编程语言', description: 'Python / Java / JavaScript 等', sort_order: 2, icon_url: '💻' },
    { category_name: '算法与数据结构', description: '经典算法、刷题、竞赛', sort_order: 3, icon_url: '🧮' },
    { category_name: '数据库', description: 'MySQL / Redis / 数据建模', sort_order: 4, icon_url: '🗄️' },
    { category_name: '前端开发', description: 'HTML / CSS / Vue / React', sort_order: 5, icon_url: '🎨' },
    { category_name: '工具与资源', description: '开发工具、学习网站、数据集', sort_order: 6, icon_url: '🧰' },
  ];

  const result = [];
  for (const c of categories) {
    const [category] = await Category.findOrCreate({
      where: { category_name: c.category_name },
      defaults: c,
    });
    result.push(category);
  }
  return result;
}

async function seedTags() {
  const tags = [
    { tag_name: '入门', tag_color: '#22c55e' },
    { tag_name: '实战', tag_color: '#3b82f6' },
    { tag_name: '面试', tag_color: '#f59e0b' },
    { tag_name: '视频课', tag_color: '#8b5cf6' },
    { tag_name: '电子书', tag_color: '#ec4899' },
    { tag_name: '开源项目', tag_color: '#14b8a6' },
  ];

  const result = [];
  for (const t of tags) {
    const [tag] = await Tag.findOrCreate({
      where: { tag_name: t.tag_name },
      defaults: t,
    });
    result.push(tag);
  }
  return result;
}

async function seedMaterials(users, categories, tags) {
  const teacher = users.find((u) => u.username === 'zhangwei') || users[0];
  const categoryMap = Object.fromEntries(categories.map((c) => [c.category_name, c]));
  const tagMap = Object.fromEntries(tags.map((t) => [t.tag_name, t]));

  const materials = [
    {
      title: '《机器学习》（周志华）入门导读',
      description: '系统讲解机器学习基础概念、监督学习、无监督学习与模型评估，适合零基础读者建立知识框架。',
      material_type: 'book',
      author: '周志华',
      difficulty: 'beginner',
      duration_minutes: 1200,
      language: '中文',
      category: categoryMap['人工智能'],
      tags: ['入门', '电子书'],
      view_count: 1286,
      like_count: 342,
      avg_rating: 4.7,
      rating_count: 128,
      is_featured: 1,
    },
    {
      title: 'Python 数据分析实战 30 讲',
      description: '从 Pandas、NumPy 到可视化，结合真实数据集完成清洗、统计分析与图表输出。',
      material_type: 'course',
      author: '张伟老师',
      difficulty: 'intermediate',
      duration_minutes: 900,
      language: '中文',
      category: categoryMap['编程语言'],
      tags: ['实战', '视频课'],
      view_count: 2154,
      like_count: 518,
      avg_rating: 4.8,
      rating_count: 203,
      is_featured: 1,
    },
    {
      title: 'LeetCode 高频算法题精讲（上）',
      description: '数组、链表、栈、队列与双指针专题，覆盖面试高频题型与常见写法模板。',
      material_type: 'article',
      author: '陈昊',
      difficulty: 'intermediate',
      duration_minutes: 480,
      language: '中文',
      category: categoryMap['算法与数据结构'],
      tags: ['面试', '实战'],
      view_count: 1733,
      like_count: 426,
      avg_rating: 4.5,
      rating_count: 96,
      is_featured: 0,
    },
    {
      title: 'MySQL 从零到入门：表设计与索引',
      description: '讲解关系型数据库表结构设计、字段类型选择、主键外键、索引原理与常见优化手段。',
      material_type: 'tutorial',
      author: '李明',
      difficulty: 'beginner',
      duration_minutes: 600,
      language: '中文',
      category: categoryMap['数据库'],
      tags: ['入门'],
      view_count: 986,
      like_count: 217,
      avg_rating: 4.4,
      rating_count: 74,
      is_featured: 0,
    },
    {
      title: 'Vue3 + Element Plus 后台管理系统实战',
      description: '从零搭建前后端分离后台项目，涵盖路由、状态管理、权限控制与接口联调。',
      material_type: 'video',
      author: '王芳',
      difficulty: 'intermediate',
      duration_minutes: 1500,
      language: '中文',
      category: categoryMap['前端开发'],
      tags: ['实战', '视频课', '开源项目'],
      view_count: 2641,
      like_count: 632,
      avg_rating: 4.9,
      rating_count: 261,
      is_featured: 1,
    },
    {
      title: '常用 AI 开发工具与数据集合集',
      description: '整理学习 AI 过程中常用的开发工具、公开数据集与在线练习平台。',
      material_type: 'dataset',
      author: '张伟老师',
      difficulty: 'beginner',
      duration_minutes: 120,
      language: '中文',
      category: categoryMap['工具与资源'],
      tags: ['入门', '开源项目'],
      view_count: 764,
      like_count: 158,
      avg_rating: 4.3,
      rating_count: 52,
      is_featured: 0,
    },
  ];

  const result = [];
  for (const m of materials) {
    const existing = await Material.findOne({ where: { title: m.title } });
    if (existing) {
      result.push(existing);
      continue;
    }
    const material = await Material.create({
      title: m.title,
      description: m.description,
      material_type: m.material_type,
      author: m.author,
      difficulty: m.difficulty,
      duration_minutes: m.duration_minutes,
      language: m.language,
      category_id: m.category.category_id,
      uploader_id: teacher.user_id,
      view_count: m.view_count,
      like_count: m.like_count,
      avg_rating: m.avg_rating,
      rating_count: m.rating_count,
      status: 1,
      is_featured: m.is_featured,
    });

    const tagRecords = m.tags.map((name) => tagMap[name]).filter(Boolean);
    if (tagRecords.length) {
      await material.setTags(tagRecords);
    }
    result.push(material);
  }
  return result;
}

async function seedNotes(users, materials) {
  const liming = users.find((u) => u.username === 'liming') || users[0];
  const [first, second] = materials;
  const notes = [
    {
      material_id: first.material_id,
      title: '监督学习与无监督学习区别整理',
      content: '监督学习需要标注标签，用于分类与回归；无监督学习从数据本身找结构，如聚类、降维。下周补充模型评估指标部分。',
      is_public: 1,
    },
    {
      material_id: second.material_id,
      title: 'Pandas 常用方法速记',
      content: 'read_csv / head / describe / groupby / merge / fillna / dropna，练习时多注意缺失值与类型转换问题。',
      is_public: 0,
    },
  ];

  for (const n of notes) {
    await Note.findOrCreate({
      where: { material_id: n.material_id, title: n.title },
      defaults: { ...n, user_id: liming.user_id },
    });
  }
}

async function seedCollections(users, materials) {
  const wangfang = users.find((u) => u.username === 'wangfang') || users[0];
  const [first, second, fifth] = materials;

  const [collection] = await Collection.findOrCreate({
    where: { user_id: wangfang.user_id, collection_name: '前端进阶收藏' },
    defaults: {
      user_id: wangfang.user_id,
      collection_name: '前端进阶收藏',
      description: '后台开发方向相关资料',
      is_public: 1,
    },
  });

  for (const material of [first, second, fifth]) {
    const exists = await CollectionMaterial.findOne({
      where: { collection_id: collection.collection_id, material_id: material.material_id },
    });
    if (!exists) {
      await CollectionMaterial.create({
        collection_id: collection.collection_id,
        material_id: material.material_id,
      });
    }
  }

  await collection.update({ item_count: await CollectionMaterial.count({ where: { collection_id: collection.collection_id } }) });
}

async function seedComments(users, materials) {
  const liming = users.find((u) => u.username === 'liming');
  const wangfang = users.find((u) => u.username === 'wangfang');
  const chenhao = users.find((u) => u.username === 'chenhao');
  const [first, second, fifth] = materials;

  const comments = [
    { user: liming, material: first, content: '讲解很系统，适合打基础，配合课后习题效果更好。', rating: 5, like_count: 23 },
    { user: wangfang, material: fifth, content: '实战项目完整，路由和权限部分讲得很清楚，跟着做了一遍。', rating: 5, like_count: 41 },
    { user: chenhao, material: second, content: '案例贴近真实工作场景，Pandas 部分可以再补充一些缺失值处理案例。', rating: 4, like_count: 12 },
  ];

  for (const c of comments) {
    await Comment.findOrCreate({
      where: { user_id: c.user.user_id, material_id: c.material.material_id, content: c.content },
      defaults: {
        user_id: c.user.user_id,
        material_id: c.material.material_id,
        content: c.content,
        rating: c.rating,
        like_count: c.like_count,
        status: 1,
      },
    });
  }
}

async function seedProgress(users, materials) {
  const liming = users.find((u) => u.username === 'liming');
  const [first, second] = materials;

  const progressList = [
    { user_id: liming.user_id, material_id: first.material_id, progress_status: 'in_progress', progress_percent: 60, total_study_minutes: 320 },
    { user_id: liming.user_id, material_id: second.material_id, progress_status: 'completed', progress_percent: 100, total_study_minutes: 540 },
  ];

  for (const p of progressList) {
    await LearningProgress.findOrCreate({
      where: { user_id: p.user_id, material_id: p.material_id },
      defaults: { ...p, start_time: new Date(), last_study_time: new Date() },
    });
  }
}

async function run() {
  await sequelize.authenticate();
  logger.info('✓ 数据库连接成功，开始写入演示数据…');

  const users = await seedUsers();
  const categories = await seedCategories();
  const tags = await seedTags();
  const materials = await seedMaterials(users, categories, tags);
  await seedNotes(users, materials);
  await seedCollections(users, materials);
  await seedComments(users, materials);
  await seedProgress(users, materials);

  logger.info('✓ 演示数据写入完成（账号密码：123456）');
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    logger.error(`种子数据写入失败: ${error.message}`);
    process.exit(1);
  });
