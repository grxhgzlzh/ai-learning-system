import { defineStore } from 'pinia';
import {
  login as apiLogin,
  register as apiRegister,
  getProfile,
  logout as apiLogout,
  type UserInfo,
  type LoginParams,
  type RegisterParams,
} from '@/api/auth';

interface UserState {
  accessToken: string;
  refreshToken: string;
  userInfo: UserInfo | null;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    accessToken: '',
    refreshToken: '',
    userInfo: null,
  }),

  getters: {
    isLoggedIn: (state) => !!state.accessToken,
    isAdmin: (state) => state.userInfo?.user_role === 'admin',
    nickname: (state) => state.userInfo?.nickname || '',
    avatar: (state) => state.userInfo?.avatar_url || '',
    role: (state) => state.userInfo?.user_role || 'student',
  },

  actions: {
    setTokens(accessToken: string, refreshToken: string) {
      this.accessToken = accessToken;
      this.refreshToken = refreshToken;
    },

    async login(params: LoginParams) {
      const res = await apiLogin(params);
      this.setTokens(res.accessToken, res.refreshToken);
      this.userInfo = res.user;
    },

    async register(params: RegisterParams) {
      const res = await apiRegister(params);
      this.setTokens(res.accessToken, res.refreshToken);
      this.userInfo = res.user;
    },

    async fetchProfile() {
      const info = await getProfile();
      this.userInfo = info;
    },

    async logout() {
      try {
        await apiLogout();
      } catch {
        // 忽略登出接口异常，本地清理即可
      } finally {
        this.$reset();
      }
    },
  },

  persist: {
    key: 'ai-learning-user',
    paths: ['accessToken', 'refreshToken', 'userInfo'],
  },
});
