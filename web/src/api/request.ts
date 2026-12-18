import axios, { type AxiosInstance, type AxiosResponse } from 'axios';
import { ElMessage } from 'element-plus';
import NProgress from 'nprogress';
import 'nprogress/nprogress.css';

const REQUEST_KEY = 'ai-learning-user';

const service: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/** 从本地持久化状态中读取访问令牌 */
function getAccessToken(): string {
  try {
    const raw = localStorage.getItem(REQUEST_KEY);
    if (!raw) return '';
    const state = JSON.parse(raw);
    return state.accessToken || '';
  } catch {
    return '';
  }
}

// 请求拦截：携带 Token
service.interceptors.request.use(
  (config) => {
    NProgress.start();
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截：统一拆包
service.interceptors.response.use(
  (response: AxiosResponse) => {
    NProgress.done();
    const res = response.data;

    if (res.code === 0) {
      return res.data;
    }

    ElMessage.error(res.message || '请求失败');
    return Promise.reject(new Error(res.message || '请求失败'));
  },
  (error) => {
    NProgress.done();
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message || '网络异常';

    if (status === 401) {
      localStorage.removeItem(REQUEST_KEY);
      ElMessage.error('登录已过期，请重新登录');
      if (window.location.pathname !== '/auth/login') {
        window.location.href = '/auth/login';
      }
    } else if (status === 403) {
      ElMessage.error('权限不足');
    } else if (status === 429) {
      ElMessage.error('请求过于频繁，请稍后再试');
    } else {
      ElMessage.error(message);
    }
    return Promise.reject(error);
  }
);

export default service;
