// 资料类型映射
export const MATERIAL_TYPE_MAP: Record<string, string> = {
  course: '课程',
  book: '电子书',
  paper: '论文',
  video: '视频',
  article: '文章',
  tutorial: '教程',
  dataset: '数据集',
  tool: '工具',
};

// 难度映射
export const DIFFICULTY_MAP: Record<string, string> = {
  beginner: '入门',
  intermediate: '进阶',
  advanced: '高级',
};

// 学习状态映射
export const PROGRESS_STATUS_MAP: Record<string, { label: string; color: string }> = {
  not_started: { label: '未开始', color: '#94a3b8' },
  in_progress: { label: '学习中', color: '#3b82f6' },
  completed: { label: '已完成', color: '#22c55e' },
  paused: { label: '已暂停', color: '#f59e0b' },
};

// 类型筛选选项
export const MATERIAL_TYPE_OPTIONS = Object.entries(MATERIAL_TYPE_MAP).map(([value, label]) => ({
  value,
  label,
}));

// 难度筛选选项
export const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTY_MAP).map(([value, label]) => ({
  value,
  label,
}));
