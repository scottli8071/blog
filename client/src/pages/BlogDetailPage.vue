<template>
  <DefaultLayout>
    <div class="container">
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="post" class="post-detail">
        <article class="article">
          <header class="article-header">
            <span v-if="post.category" class="post-category">{{ post.category.name }}</span>
            <h1>{{ post.title }}</h1>
            <div class="article-meta">
              <span>{{ formatDate(post.published_at) }}</span>
              <span>{{ post.view_count }} 次浏览</span>
            </div>
            <div v-if="post.tags && post.tags.length" class="article-tags">
              <span v-for="tag in post.tags" :key="tag.id" class="tag">#{{ tag.name }}</span>
            </div>
          </header>
          <div class="article-content" v-html="post.content"></div>
        </article>
        <section class="comments-section">
          <h3>评论 ({{ comments.length }})</h3>
          <div class="comment-form">
            <div class="form-row">
              <input v-model="commentForm.nickname" class="form-input" placeholder="昵称（必填）" />
            </div>
            <textarea v-model="commentForm.content" class="form-input" placeholder="写点什么...（2-1000字）" rows="3"></textarea>
            <button class="btn btn-primary btn-sm" @click="submitComment" :disabled="submitting">
              {{ submitting ? '提交中...' : '发表评论' }}
            </button>
          </div>
          <div v-if="comments.length" class="comments-list">
            <div v-for="comment in comments" :key="comment.id" class="comment-item">
              <div class="comment-header">
                <strong>{{ comment.nickname }}</strong>
                <span class="comment-time">{{ formatDate(comment.created_at) }}</span>
              </div>
              <p class="comment-text">{{ comment.content }}</p>
            </div>
          </div>
          <div v-else class="empty" style="padding: 20px">暂无评论，来抢沙发吧~</div>
        </section>
      </div>
      <div v-else class="empty">文章不存在</div>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { getPost } from '../api/posts.js';

const route = useRoute();
const post = ref(null);
const loading = ref(false);
const comments = ref([]);
const commentForm = ref({ nickname: '', content: '' });
const submitting = ref(false);

onMounted(() => fetchPost());
watch(() => route.params.slug, () => fetchPost());

async function fetchPost() {
  loading.value = true;
  try {
    const res = await getPost(route.params.slug);
    post.value = res.data.data;
    // 评论功能后续阶段完善
    comments.value = [];
  } catch {
    post.value = null;
  } finally {
    loading.value = false;
  }
}

async function submitComment() {
  // 评论功能在第四阶段实现
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN');
}
</script>

<style scoped>
.post-detail {
  max-width: 800px;
  margin: 0 auto;
}

.article {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 32px;
  margin-bottom: 24px;
}

.article-header {
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--color-border);
}

.post-category {
  display: inline-block;
  background: rgba(37, 99, 235, 0.1);
  color: var(--color-primary);
  font-size: 13px;
  padding: 4px 10px;
  border-radius: 4px;
  margin-bottom: 12px;
}

.article-header h1 {
  font-size: 28px;
  line-height: 1.4;
  margin-bottom: 12px;
}

.article-meta {
  font-size: 14px;
  color: var(--color-text-secondary);
  display: flex;
  gap: 16px;
}

.article-tags {
  margin-top: 12px;
}

.article-tags .tag {
  display: inline-block;
  font-size: 13px;
  color: var(--color-primary);
  margin-right: 8px;
}

.article-content {
  line-height: 1.8;
  font-size: 16px;
}

.article-content :deep(h1),
.article-content :deep(h2),
.article-content :deep(h3) {
  margin-top: 24px;
  margin-bottom: 12px;
}

.article-content :deep(p) {
  margin-bottom: 12px;
}

.article-content :deep(img) {
  max-width: 100%;
  border-radius: var(--radius);
  margin: 16px 0;
}

.article-content :deep(pre) {
  background: #f6f8fa;
  padding: 16px;
  border-radius: var(--radius);
  overflow-x: auto;
  margin: 16px 0;
}

.article-content :deep(code) {
  background: #f6f8fa;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 14px;
}

.article-content :deep(blockquote) {
  border-left: 4px solid var(--color-primary);
  padding-left: 16px;
  color: var(--color-text-secondary);
  margin: 16px 0;
}

.comments-section {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 24px;
}

.comments-section h3 {
  font-size: 18px;
  margin-bottom: 16px;
}

.comment-form {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--color-border);
}

.form-row {
  margin-bottom: 12px;
}

.comment-form .form-input {
  margin-bottom: 12px;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  padding: 12px;
  border-radius: var(--radius);
  background: var(--color-bg-secondary);
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;
  font-size: 14px;
}

.comment-time {
  color: var(--color-text-secondary);
  font-size: 13px;
}

.comment-text {
  font-size: 14px;
  line-height: 1.6;
}
</style>
