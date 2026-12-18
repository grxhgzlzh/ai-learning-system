import request from './request';
import type { Material } from './material';

export interface AdminUser {
  user_id: number;
  username: string;
  nickname: string;
  email: string;
  avatar_url?: string;
  bio?: string;
  user_role: 'student' | 'teacher' | 'admin';
  status: number;
  create_time: string;
}

export interface AdminComment {
  comment_id: number;
  user_id: number;
  material_id: number;
  content: string;
  rating?: number | null;
  like_count: number;
  status: number;
  create_time: string;
  user?: { nickname: string };
  material?: { title: string };
}

export interface AdminDashboard {
  stats: {
    total_users: number;
    total_materials: number;
    total_categories: number;
    total_comments: number;
  };
  recent_materials: Material[];
}

export const adminApi = {
  // 工作台统计
  dashboard: () => request.get<AdminDashboard, AdminDashboard>('/admin/dashboard'),

  // 用户列表
  users: (params: { page?: number; pageSize?: number; status?: number; role?: string }) =>
    request.get<{ list: AdminUser[]; total: number; page: number; pageSize: number }, any>('/admin/users', { params }),

  // 更新用户状态
  updateUserStatus: (id: number, status: number) =>
    request.put(`/admin/users/${id}/status`, { status }),

  // 资料列表
  materials: (params: { page?: number; pageSize?: number; status?: number; keyword?: string }) =>
    request.get<{ list: Material[]; total: number; page: number; pageSize: number }, any>('/admin/materials', { params }),

  // 精选切换
  toggleFeatured: (id: number, isFeatured: number) =>
    request.put(`/admin/materials/${id}/featured`, { is_featured: isFeatured }),

  // 删除资料
  removeMaterial: (id: number) => request.delete(`/admin/materials/${id}`),

  // 评论列表
  comments: (params: { page?: number; pageSize?: number }) =>
    request.get<{ list: AdminComment[]; total: number; page: number; pageSize: number }, any>('/admin/comments', { params }),

  // 删除评论
  removeComment: (id: number) => request.delete(`/admin/comments/${id}`),
};
