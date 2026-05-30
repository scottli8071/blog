<template>
  <div class="admin-layout">
    <AppHeader />
    <div class="admin-body">
      <aside class="admin-sidebar" :class="{ open: sidebarOpen }">
        <nav class="sidebar-nav">
          <router-link to="/admin" @click="closeSidebar">
            <span>Dashboard</span>
          </router-link>
          <router-link to="/admin/posts" @click="closeSidebar">
            <span>文章管理</span>
          </router-link>
          <router-link to="/admin/posts/new" @click="closeSidebar">
            <span>写文章</span>
          </router-link>
          <router-link to="/admin/media" @click="closeSidebar">
            <span>媒体管理</span>
          </router-link>
          <router-link to="/admin/comments" @click="closeSidebar">
            <span>评论管理</span>
          </router-link>
          <router-link to="/admin/settings" @click="closeSidebar">
            <span>站点设置</span>
          </router-link>
          <hr />
          <a href="#" @click.prevent="handleLogout">
            <span>退出登录</span>
          </a>
        </nav>
      </aside>
      <main class="admin-content">
        <slot />
      </main>
    </div>
    <div class="toast-container">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['toast', `toast-${toast.type}`]"
      >
        {{ toast.message }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import AppHeader from '../components/layout/AppHeader.vue';
import { useAuthStore } from '../stores/auth.js';
import { useUiStore } from '../stores/ui.js';

const router = useRouter();
const authStore = useAuthStore();
const uiStore = useUiStore();
const sidebarOpen = computed(() => uiStore.sidebarOpen);
const toasts = computed(() => uiStore.toasts);

function closeSidebar() {
  uiStore.sidebarOpen = false;
}

function handleLogout() {
  authStore.logout();
  router.push('/login');
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.admin-body {
  display: flex;
  flex: 1;
}

.admin-sidebar {
  width: 220px;
  background: var(--color-bg);
  border-right: 1px solid var(--color-border);
  padding: 16px 0;
  flex-shrink: 0;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
}

.sidebar-nav a {
  padding: 10px 24px;
  color: var(--color-text-secondary);
  font-size: 14px;
  transition: all 0.2s;
}

.sidebar-nav a:hover {
  background: var(--color-bg-secondary);
  color: var(--color-text);
}

.sidebar-nav a.router-link-active {
  color: var(--color-primary);
  background: rgba(37, 99, 235, 0.05);
  font-weight: 500;
}

.sidebar-nav hr {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: 8px 16px;
}

.admin-content {
  flex: 1;
  padding: 24px;
  background: var(--color-bg-secondary);
  min-height: calc(100vh - var(--header-height));
}
</style>
