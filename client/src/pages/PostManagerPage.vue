<template>
  <AdminLayout>
    <div>
      <div class="dashboard-header">
        <h2 class="page-title">文章管理</h2>
        <router-link to="/admin/posts/new" class="btn btn-primary">写文章</router-link>
      </div>
      <div class="filter-bar">
        <select v-model="statusFilter" class="form-input" style="width: auto" @change="fetchPosts">
          <option value="">全部状态</option>
          <option value="published">已发布</option>
          <option value="draft">草稿</option>
          <option value="archived">已归档</option>
        </select>
        <input v-model="searchQuery" class="form-input" placeholder="搜索标题..." style="width: 200px" @keyup.enter="fetchPosts" />
      </div>
      <div v-if="loading" class="loading">加载中...</div>
      <table v-else-if="posts.length" class="data-table">
        <thead>
          <tr>
            <th>标题</th>
            <th>状态</th>
            <th>分类</th>
            <th>浏览量</th>
            <th>创建时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="post in posts" :key="post.id">
            <td><router-link :to="`/blog/${post.slug}`" class="post-link">{{ post.title }}</router-link></td>
            <td><span :class="['status-badge', `status-${post.status}`]">{{ statusMap[post.status] }}</span></td>
            <td>{{ post.category?.name || '-' }}</td>
            <td>{{ post.view_count }}</td>
            <td>{{ formatDate(post.created_at) }}</td>
            <td>
              <router-link :to="`/admin/posts/${post.id}/edit`" class="btn btn-sm btn-secondary">编辑</router-link>
              <button class="btn btn-sm btn-danger" @click="handleDelete(post.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">暂无文章</div>
      <div v-if="pagination && pagination.totalPages > 1" class="pagination">
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page <= 1" @click="fetchPosts(pagination.page - 1)">上一页</button>
        <span class="page-info">{{ pagination.page }} / {{ pagination.totalPages }}</span>
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page >= pagination.totalPages" @click="fetchPosts(pagination.page + 1)">下一页</button>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getAllPosts, deletePost } from '../api/posts.js';
import { useUiStore } from '../stores/ui.js';

const uiStore = useUiStore();
const posts = ref([]);
const pagination = ref(null);
const loading = ref(false);
const statusFilter = ref('');
const searchQuery = ref('');
const statusMap = { published: '已发布', draft: '草稿', archived: '已归档' };

onMounted(() => fetchPosts());

async function fetchPosts(page = 1) {
  loading.value = true;
  try {
    const params = { page, limit: 15 };
    if (statusFilter.value) params.status = statusFilter.value;
    if (searchQuery.value) params.search = searchQuery.value;
    const res = await getAllPosts(params);
    posts.value = res.data.data;
    pagination.value = res.data.pagination;
  } finally {
    loading.value = false;
  }
}

async function handleDelete(id) {
  if (!confirm('确定要删除这篇文章吗？')) return;
  try {
    await deletePost(id);
    uiStore.addToast('文章已删除');
    fetchPosts(pagination.value?.page || 1);
  } catch (err) {
    uiStore.addToast(err.response?.data?.message || '删除失败', 'error');
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN');
}
</script>

<style scoped>
.dashboard-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.page-title { font-size: 22px; }
.filter-bar { display: flex; gap: 12px; margin-bottom: 16px; }

.data-table { width: 100%; background: var(--color-bg); border-radius: var(--radius); box-shadow: var(--shadow); border-collapse: collapse; }
.data-table th, .data-table td { padding: 12px 16px; text-align: left; font-size: 14px; border-bottom: 1px solid var(--color-border); }
.data-table th { font-weight: 600; color: var(--color-text-secondary); font-size: 13px; }

.post-link { color: var(--color-text); font-weight: 500; }
.post-link:hover { color: var(--color-primary); }

.status-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.status-published { background: #dcfce7; color: #16a34a; }
.status-draft { background: #fef3c7; color: #d97706; }
.status-archived { background: #f3f4f6; color: #6b7280; }

td .btn { margin-right: 6px; }
.pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 20px; }
.page-info { font-size: 14px; color: var(--color-text-secondary); }
</style>
