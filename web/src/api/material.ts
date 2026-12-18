import request from './request';

export interface Category {
  category_id: number;
  category_name: string;
  parent_id?: number | null;
  description?: string;
  sort_order: number;
  icon_url?: string;
  status?: number;
  children?: Category[];
}

export interface Tag {
  tag_id: number;
  tag_name: string;
  tag_color: string;
  use_count: number;
}

export interface Material {
  material_id: number;
  title: string;
  description?: string;
  material_type: string;
  author?: string;
  publisher?: string;
  source_url?: string;
  file_url?: string;
  cover_image_url?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  duration_minutes?: number;
  publish_date?: string;
  language: string;
  category_id: number;
  uploader_id: number;
  view_count: number;
  download_count: number;
  like_count: number;
  avg_rating: number;
  rating_count: number;
  status: number;
  is_featured: number;
  create_time: string;
  category?: Pick<Category, 'category_id' | 'category_name'>;
  uploader?: Pick<User, 'user_id' | 'nickname' | 'avatar_url'>;
  tags?: Tag[];
}

export interface Paginated<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface User {
  user_id: number;
  nickname: string;
  avatar_url?: string;
}

// ---------- 分类 ----------
export const categoryApi = {
  tree: () => request.get<Category[], Category[]>('/categories/tree'),
  list: (params: { page?: number; pageSize?: number; parentId?: number }) =>
    request.get<Paginated<Category>, Paginated<Category>>('/categories', { params }),
  detail: (id: number) => request.get<Category, Category>(`/categories/${id}`),
  create: (data: Partial<Category>) => request.post('/categories', data),
  update: (id: number, data: Partial<Category>) => request.put(`/categories/${id}`, data),
  remove: (id: number) => request.delete(`/categories/${id}`),
};

// ---------- 标签 ----------
export const tagApi = {
  list: (params: { page?: number; pageSize?: number; keyword?: string }) =>
    request.get<Paginated<Tag>, Paginated<Tag>>('/tags', { params }),
  hot: (limit = 20) => request.get<Tag[], Tag[]>('/tags/hot', { params: { limit } }),
  materials: (id: number, params: { page?: number; pageSize?: number }) =>
    request.get<Paginated<Material>, Paginated<Material>>(`/tags/${id}/materials`, { params }),
};

// ---------- 资料 ----------
export interface MaterialQuery {
  page?: number;
  pageSize?: number;
  keyword?: string;
  categoryId?: number;
  type?: string;
  difficulty?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  tagId?: number;
}

export const materialApi = {
  list: (params: MaterialQuery) =>
    request.get<Paginated<Material>, Paginated<Material>>('/materials', { params }),
  featured: () => request.get<Material[], Material[]>('/materials/featured'),
  detail: (id: number) => request.get<Material, Material>(`/materials/${id}`),
  search: (params: MaterialQuery) =>
    request.get<Paginated<Material>, Paginated<Material>>('/materials/search', { params }),
  create: (data: Omit<Partial<Material>, 'tags'> & { tags?: string[] }) =>
    request.post<Material, Material>('/materials', data),
  update: (id: number, data: Omit<Partial<Material>, 'tags'> & { tags?: string[] }) =>
    request.put<Material, Material>(`/materials/${id}`, data),
  remove: (id: number) => request.delete(`/materials/${id}`),
  like: (id: number) => request.post<{ like_count: number }, { like_count: number }>(`/materials/${id}/like`),
};
