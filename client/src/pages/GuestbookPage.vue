<template>
  <DefaultLayout>
    <div class="container" style="max-width: 700px">
      <h2 class="page-title">留言板</h2>
      <div class="comment-form">
        <div class="form-row-inline">
          <input v-model="form.nickname" class="form-input" placeholder="昵称（必填）" />
          <input v-model="form.email" class="form-input" placeholder="邮箱（选填，不公开）" />
        </div>
        <textarea v-model="form.content" class="form-input" placeholder="写点什么吧...（2-1000字）" rows="4"></textarea>
        <button class="btn btn-primary" @click="submitMessage" :disabled="submitting">
          {{ submitting ? '提交中...' : '留言' }}
        </button>
        <div v-if="msg" :class="['form-msg', msgType]">{{ msg }}</div>
      </div>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="messages.length" class="messages-list">
        <div v-for="item in messages" :key="item.id" class="message-item">
          <div class="message-header">
            <strong>{{ item.nickname }}</strong>
            <span class="message-time">{{ formatDate(item.created_at) }}</span>
          </div>
          <p class="message-text">{{ item.content }}</p>
        </div>
      </div>
      <div v-else class="empty">暂无留言，来做第一个吧~</div>
      <div v-if="pagination && pagination.totalPages > 1" class="pagination">
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page <= 1" @click="fetchMessages(pagination.page - 1)">上一页</button>
        <span class="page-info">{{ pagination.page }} / {{ pagination.totalPages }}</span>
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page >= pagination.totalPages" @click="fetchMessages(pagination.page + 1)">下一页</button>
      </div>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { getGuestbook, postGuestbook } from '../api/comments.js';

const messages = ref([]);
const pagination = ref(null);
const loading = ref(false);
const submitting = ref(false);
const form = ref({ nickname: '', email: '', content: '' });
const msg = ref('');
const msgType = ref('');

onMounted(() => fetchMessages());

async function fetchMessages(page = 1) {
  loading.value = true;
  try {
    const res = await getGuestbook({ page, limit: 15 });
    messages.value = res.data.data;
    pagination.value = res.data.pagination;
  } finally {
    loading.value = false;
  }
}

async function submitMessage() {
  if (!form.value.nickname.trim()) {
    msg.value = '请输入昵称'; msgType.value = 'error'; return;
  }
  if (!form.value.content || form.value.content.length < 2) {
    msg.value = '留言内容至少2个字'; msgType.value = 'error'; return;
  }
  submitting.value = true;
  msg.value = '';
  try {
    const res = await postGuestbook(form.value);
    msg.value = res.data.message; msgType.value = 'success';
    form.value.content = '';
    fetchMessages();
  } catch (err) {
    msg.value = err.response?.data?.message || '留言失败'; msgType.value = 'error';
  } finally {
    submitting.value = false;
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
</script>

<style scoped>
.page-title { font-size: 22px; margin-bottom: 20px; }

.comment-form {
  background: var(--color-bg);
  padding: 20px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin-bottom: 24px;
}

.form-row-inline {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
}

.form-row-inline .form-input { flex: 1; }

.comment-form .form-input { margin-bottom: 12px; }

.form-msg {
  margin-top: 8px;
  font-size: 14px;
  padding: 6px 10px;
  border-radius: 4px;
}
.form-msg.success { background: #dcfce7; color: #16a34a; }
.form-msg.error { background: #fef2f2; color: #ef4444; }

.messages-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  background: var(--color-bg);
  padding: 16px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.message-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  font-size: 14px;
}

.message-time { color: var(--color-text-secondary); font-size: 13px; }
.message-text { font-size: 14px; line-height: 1.6; white-space: pre-wrap; }

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}
.page-info { font-size: 14px; color: var(--color-text-secondary); }

@media (max-width: 500px) {
  .form-row-inline { flex-direction: column; }
}
</style>
