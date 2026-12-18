import request from './request';
import type { Material } from './material';

// ---------- 评论 ----------
export interface CommentItem {
  comment_id: number;
  user_id: number;
  material_id: number;
  content: string;
  rating?: number | null;
  parent_comment_id?: number | null;
  like_count: number;
  status: number;
  create_time: string;
  user?: { user_id: number; nickname: string; avatar_url?: string };
  replies?: CommentItem[];
}

export const commentApi = {
  list: (materialId: number, params: { page?: number; pageSize?: number }) =>
    request.get<{ list: CommentItem[]; total: number; page: number; pageSize: number }, any>(
      `/comments/material/${materialId}`,
      { params }
    ),
  create: (materialId: number, data: { content: string; rating?: number | null; parent_comment_id?: number | null }) =>
    request.post<CommentItem, CommentItem>(`/comments/material/${materialId}`, data),
  remove: (id: number) => request.delete(`/comments/${id}`),
  like: (id: number) => request.post<{ like_count: number }, { like_count: number }>(`/comments/${id}/like`),
};

// ---------- 笔记 ----------
export interface NoteItem {
  note_id: number;
  user_id: number;
  material_id: number;
  title: string;
  content: string;
  is_public: number;
  like_count: number;
  create_time: string;
  update_time: string;
  material?: Pick<Material, 'material_id' | 'title' | 'cover_image_url'>;
  author?: { user_id: number; nickname: string; avatar_url?: string };
}

export const noteApi = {
  mine: (params: { page?: number; pageSize?: number; materialId?: number; isPublic?: number }) =>
    request.get<{ list: NoteItem[]; total: number; page: number; pageSize: number }, any>('/notes/mine', { params }),
  detail: (id: number) => request.get<NoteItem, NoteItem>(`/notes/${id}`),
  create: (data: { material_id: number; title: string; content: string; is_public?: number }) =>
    request.post<NoteItem, NoteItem>('/notes', data),
  update: (id: number, data: { material_id: number; title: string; content: string; is_public?: number }) =>
    request.put<NoteItem, NoteItem>(`/notes/${id}`, data),
  remove: (id: number) => request.delete(`/notes/${id}`),
};

// ---------- 收藏夹 ----------
export interface CollectionItem {
  collection_id: number;
  user_id: number;
  collection_name: string;
  description?: string;
  cover_url?: string;
  is_public: number;
  item_count: number;
  create_time: string;
  materials?: Material[];
}

export const collectionApi = {
  mine: (params: { page?: number; pageSize?: number }) =>
    request.get<{ list: CollectionItem[]; total: number; page: number; pageSize: number }, any>('/collections/mine', { params }),
  detail: (id: number) => request.get<CollectionItem, CollectionItem>(`/collections/${id}`),
  create: (data: { collection_name: string; description?: string; cover_url?: string; is_public?: number }) =>
    request.post<CollectionItem, CollectionItem>('/collections', data),
  update: (id: number, data: { collection_name: string; description?: string; cover_url?: string; is_public?: number }) =>
    request.put<CollectionItem, CollectionItem>(`/collections/${id}`, data),
  remove: (id: number) => request.delete(`/collections/${id}`),
  addMaterial: (id: number, materialId: number) =>
    request.post(`/collections/${id}/materials`, { material_id: materialId }),
  removeMaterial: (id: number, materialId: number) =>
    request.delete(`/collections/${id}/materials/${materialId}`),
};

// ---------- 学习进度 ----------
export interface ProgressItem {
  user_id: number;
  material_id: number;
  progress_status: 'not_started' | 'in_progress' | 'completed' | 'paused';
  progress_percent: number;
  total_study_minutes: number;
  last_study_time?: string;
  start_time?: string;
  complete_time?: string;
  material?: Pick<Material, 'material_id' | 'title' | 'cover_image_url' | 'difficulty' | 'duration_minutes'>;
}

export const progressApi = {
  list: (params: { page?: number; pageSize?: number; status?: string }) =>
    request.get<{ list: ProgressItem[]; total: number; page: number; pageSize: number }, any>('/progress', { params }),
  stats: () =>
    request.get<{
      total_materials: number;
      completed_count: number;
      in_progress_count: number;
      total_study_minutes: number;
    }, any>('/progress/stats'),
  start: (materialId: number) =>
    request.post<ProgressItem, ProgressItem>(`/progress/materials/${materialId}/start`),
  update: (materialId: number, data: { progress_percent?: number; progress_status?: string }) =>
    request.put<ProgressItem, ProgressItem>(`/progress/materials/${materialId}`, data),
  complete: (materialId: number) =>
    request.post<ProgressItem, ProgressItem>(`/progress/materials/${materialId}/complete`),
  detail: (materialId: number) =>
    request.get<ProgressItem | null, ProgressItem | null>(`/progress/materials/${materialId}`),
};
