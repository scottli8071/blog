<template>
  <AdminLayout>
    <div>
      <h2 class="page-title">评论管理</h2>
      <div class="filter-bar">
        <select v-model="statusFilter" class="form-input" style="width: auto" @change="fetchComments">
          <option value="">全部</option>
          <option value="approved">已通过</option>
          <option value="pending">待审核</option>
          <option value="spam">垃圾</option>
        </select>
      </div>
      <div v-if="loading" class="loading">加载中...</div>
      <table v-else-if="comments.length" class="data-table">
        <thead>
          <tr>
            <th>昵称</th>
            <th>内容</th>
            <th>来源</th>
            <th>状态</th>
            <th>时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="comment in comments" :key="comment.id">
            <td><strong>{{ comment.nickname }}</strong></td>
            <td class="comment-content">{{ comment.content }}</td>
            <td>
              <router-link v-if="comment.post" :to="`/blog/${comment.post.slug}`" class="post-link">
                {{ comment.post.title.slice(0, 15) }}...
              </router-link>
              <span v-else class="badge-guestbook">留言板</span>
            </td>
            <td>
              <span :class="['status-badge', `status-${comment.status}`]">
                {{ statusMap[comment.status] }}
              </span>
            </td>
            <td>{{ formatDate(comment.created_at) }}</td>
            <td>
              <button v-if="comment.status !== 'approved'" class="btn btn-sm btn-primary" @click="handleStatus(comment.id, 'approved')">通过</button>
              <button v-if="comment.status !== 'spam'" class="btn btn-sm btn-secondary" @click="handleStatus(comment.id, 'spam')">垃圾</button>
              <button class="btn btn-sm btn-danger" @click="handleDelete(comment.id)">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">暂无评论</div>
      <div v-if="pagination && pagination.totalPages > 1" class="pagination">
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page <= 1" @click="fetchComments(pagination.page - 1)">上一页</button>
        <span class="page-info">{{ pagination.page }} / {{ pagination.totalPages }}</span>
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page >= pagination.totalPages" @click="fetchComments(pagination.page + 1)">下一页</button>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getAllComments, updateCommentStatus, deleteComment } from '../api/comments.js';
import { useUiStore } from '../stores/ui.js';

const uiStore = useUiStore();
const comments = ref([]);
const pagination = ref(null);
const loading = ref(false);
const statusFilter = ref('');

const statusMap = { approved: '已通过', pending: '待审核', spam: '垃圾' };

onMounted(() => fetchComments());

async function fetchComments(page = 1) {
  loading.value = true;
  try {
    const params = { page, limit: 20 };
    if (statusFilter.value) params.status = statusFilter.value;
    const res = await getAllComments(params);
    comments.value = res.data.data;
    pagination.value = res.data.pagination;
  } finally {
    loading.value = false;
  }
}

async function handleStatus(id, status) {
  try {
    await updateCommentStatus(id, { status });
    uiStore.addToast('状态已更新');
    fetchComments(pagination.value?.page || 1);
  } catch (err) {
    uiStore.addToast('操作失败', 'error');
  }
}

async function handleDelete(id) {
  if (!confirm('确定删除？')) return;
  try {
    await deleteComment(id);
    uiStore.addToast('评论已删除');
    fetchComments(pagination.value?.page || 1);
  } catch (err) {
    uiStore.addToast('删除失败', 'error');
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit' });
}
</script>

<style scoped>
.page-title { font-size: 22px; margin-bottom: 16px; }

.filter-bar { margin-bottom: 16px; }

.data-table {
  width: 100%;
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  border-collapse: collapse;
}

.data-table th, .data-table td {
  padding: 10px 12px;
  text-align: left;
  font-size: 13px;
  border-bottom: 1px solid var(--color-border);
}

.data-table th {
  font-weight: 600;
  color: var(--color-text-secondary);
  font-size: 12px;
}

.comment-content {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.post-link { color: var(--color-primary); font-size: 12px; }

.badge-guestbook {
  background: #dbeafe;
  color: #2563eb;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
}

.status-badge {
  display: inline-block;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 11px;
}
.status-approved { background: #dcfce7; color: #16a34a; }
.status-pending { background: #fef3c7; color: #d97706; }
.status-spam { background: #fef2f2; color: #ef4444; }

td .btn { margin-right: 4px; font-size: 12px; padding: 3px 8px; }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}
.page-info { font-size: 14px; color: var(--color-text-secondary); }
</style>
