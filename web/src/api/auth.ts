import request from './request';

export interface UserInfo {
  user_id: number;
  username: string;
  nickname: string;
  email: string;
  avatar_url?: string;
  bio?: string;
  user_role: 'student' | 'teacher' | 'admin';
  status: number;
  create_time?: string;
}

export interface LoginResult {
  user: UserInfo;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginParams {
  username: string;
  password: string;
}

export interface RegisterParams {
  username: string;
  email: string;
  password: string;
  nickname?: string;
}

// 登录
export const login = (data: LoginParams) => request.post<LoginResult, LoginResult>('/auth/login', data);

// 注册
export const register = (data: RegisterParams) => request.post<LoginResult, LoginResult>('/auth/register', data);

// 刷新 Token
export const refreshToken = (refreshToken: string) =>
  request.post<{ accessToken: string; refreshToken: string; expiresIn: number }, { accessToken: string; refreshToken: string; expiresIn: number }>('/auth/refresh', { refreshToken });

// 登出
export const logout = () => request.post('/auth/logout');

// 获取当前用户信息
export const getProfile = () => request.get<UserInfo, UserInfo>('/users/profile');

// 更新个人资料
export const updateProfile = (data: Partial<UserInfo>) => request.put<UserInfo, UserInfo>('/users/profile', data);

// 修改密码
export const changePassword = (data: { old_password: string; new_password: string }) =>
  request.put('/users/password', data);

// 用户学习统计
export const getUserStats = () =>
  request.get<{
    total_materials: number;
    completed_count: number;
    in_progress_count: number;
    total_study_minutes: number;
  }, any>('/users/stats');
