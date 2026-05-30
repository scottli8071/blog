<template>
  <header class="header">
    <div class="header-inner container">
      <router-link to="/" class="logo">我的博客</router-link>
      <nav class="nav">
        <router-link to="/">首页</router-link>
        <router-link to="/blog">博客</router-link>
        <router-link to="/media">媒体</router-link>
        <router-link to="/guestbook">留言板</router-link>
        <template v-if="isAuthenticated">
          <router-link to="/admin" class="nav-admin">管理后台</router-link>
        </template>
        <template v-else>
          <router-link to="/login" class="nav-login">登录</router-link>
        </template>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../stores/auth.js';

const authStore = useAuthStore();
const isAuthenticated = computed(() => authStore.isAuthenticated);
</script>

<style scoped>
.header {
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 100;
  height: var(--header-height);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 100%;
}

.logo {
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
}

.logo:hover {
  color: var(--color-primary);
}

.nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav a {
  font-size: 15px;
  color: var(--color-text-secondary);
  transition: color 0.2s;
}

.nav a:hover,
.nav a.router-link-active {
  color: var(--color-primary);
}

.nav-admin {
  background: var(--color-primary);
  color: #fff !important;
  padding: 6px 14px;
  border-radius: var(--radius);
  font-size: 13px !important;
}

.nav-admin:hover {
  background: var(--color-primary-hover) !important;
  color: #fff !important;
}

.nav-login {
  font-size: 13px;
  color: var(--color-primary) !important;
}
</style>
