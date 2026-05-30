import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { login as loginApi, getProfile } from '../api/auth.js';

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '');
  const admin = ref(null);

  const isAuthenticated = computed(() => !!token.value);

  async function login(username, password) {
    const res = await loginApi({ username, password });
    const { token: newToken, admin: adminData } = res.data.data;
    token.value = newToken;
    admin.value = adminData;
    localStorage.setItem('token', newToken);
    return res.data;
  }

  async function fetchProfile() {
    try {
      const res = await getProfile();
      admin.value = res.data.data;
    } catch {
      logout();
    }
  }

  function logout() {
    token.value = '';
    admin.value = null;
    localStorage.removeItem('token');
  }

  return { token, admin, isAuthenticated, login, fetchProfile, logout };
});
