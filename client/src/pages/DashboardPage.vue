<template>
  <AdminLayout>
    <div>
      <h2 class="page-title">Dashboard</h2>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-number">{{ stats.postCount }}</div>
          <div class="stat-label">文章总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.commentCount }}</div>
          <div class="stat-label">评论总数</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.viewTotal }}</div>
          <div class="stat-label">总浏览量</div>
        </div>
        <div class="stat-card">
          <div class="stat-number">{{ stats.mediaCount }}</div>
          <div class="stat-label">媒体文件</div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { reactive, onMounted } from 'vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getDashboardStats } from '../api/settings.js';

const stats = reactive({ postCount: 0, commentCount: 0, viewTotal: 0, mediaCount: 0 });

onMounted(async () => {
  try {
    const res = await getDashboardStats();
    Object.assign(stats, res.data.data);
  } catch {}
});
</script>

<style scoped>
.page-title { font-size: 22px; margin-bottom: 24px; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.stat-card {
  background: var(--color-bg);
  padding: 24px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  text-align: center;
}

.stat-number {
  font-size: 32px;
  font-weight: 700;
  color: var(--color-primary);
}

.stat-label {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}
</style>
