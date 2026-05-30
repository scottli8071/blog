import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    component: () => import('../pages/HomePage.vue'),
  },
  {
    path: '/blog',
    component: () => import('../pages/BlogListPage.vue'),
  },
  {
    path: '/blog/:slug',
    component: () => import('../pages/BlogDetailPage.vue'),
  },
  {
    path: '/media',
    component: () => import('../pages/MediaGalleryPage.vue'),
  },
  {
    path: '/guestbook',
    component: () => import('../pages/GuestbookPage.vue'),
  },
  {
    path: '/login',
    component: () => import('../pages/LoginPage.vue'),
    meta: { guest: true },
  },
  // Admin routes
  {
    path: '/admin',
    component: () => import('../pages/DashboardPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/posts',
    component: () => import('../pages/PostManagerPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/posts/new',
    component: () => import('../pages/BlogEditorPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/posts/:id/edit',
    component: () => import('../pages/BlogEditorPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/media',
    component: () => import('../pages/MediaManagerPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/comments',
    component: () => import('../pages/CommentManagerPage.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/admin/settings',
    component: () => import('../pages/SettingsPage.vue'),
    meta: { requiresAuth: true },
  },
  // 404
  {
    path: '/:pathMatch(.*)*',
    component: () => import('../pages/NotFoundPage.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');

  if (to.meta.requiresAuth && !token) {
    return next('/login');
  }

  if (to.meta.guest && token) {
    return next('/admin');
  }

  next();
});

export default router;
