<template>
  <DefaultLayout>
    <div class="container">
      <section class="hero">
        <h1>欢迎来到我的博客</h1>
        <p>记录生活，分享技术</p>
      </section>
      <section class="section">
        <h2 class="section-title">最新文章</h2>
        <div v-if="loading" class="loading">加载中...</div>
        <div v-else-if="posts.length" class="post-grid">
          <router-link
            v-for="post in posts"
            :key="post.id"
            :to="`/blog/${post.slug}`"
            class="post-card"
          >
            <div v-if="post.cover_image_url" class="post-cover">
              <img :src="post.cover_image_url" :alt="post.title" />
            </div>
            <div class="post-card-body">
              <span v-if="post.category" class="post-category">{{ post.category.name }}</span>
              <h3>{{ post.title }}</h3>
              <p class="post-excerpt">{{ post.excerpt || '暂无摘要...' }}</p>
              <div class="post-meta">
                <span>{{ formatDate(post.published_at) }}</span>
                <span>{{ post.view_count }} 次浏览</span>
              </div>
            </div>
          </router-link>
        </div>
        <div v-else class="empty">暂无文章</div>
      </section>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { getPosts } from '../api/posts.js';

const posts = ref([]);
const loading = ref(false);

onMounted(async () => {
  loading.value = true;
  try {
    const res = await getPosts({ limit: 6, sort: 'newest' });
    posts.value = res.data.data;
  } catch (err) {
    console.error('获取文章失败:', err);
  } finally {
    loading.value = false;
  }
});

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN');
}
</script>

<style scoped>
.hero {
  text-align: center;
  padding: 60px 20px;
  background: var(--color-bg);
  border-radius: 12px;
  margin-bottom: 32px;
}

.hero h1 {
  font-size: 32px;
  margin-bottom: 12px;
}

.hero p {
  color: var(--color-text-secondary);
  font-size: 18px;
}

.section-title {
  font-size: 20px;
  margin-bottom: 20px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--color-primary);
  display: inline-block;
}

.post-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.post-card {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  transition: box-shadow 0.2s;
  display: block;
  color: inherit;
}

.post-card:hover {
  box-shadow: var(--shadow-lg);
}

.post-cover {
  height: 180px;
  overflow: hidden;
}

.post-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.post-card-body {
  padding: 20px;
}

.post-category {
  display: inline-block;
  background: rgba(37, 99, 235, 0.1);
  color: var(--color-primary);
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  margin-bottom: 8px;
}

.post-card-body h3 {
  font-size: 17px;
  margin-bottom: 8px;
}

.post-excerpt {
  color: var(--color-text-secondary);
  font-size: 14px;
  line-height: 1.5;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  font-size: 13px;
  color: var(--color-text-secondary);
  display: flex;
  gap: 16px;
}
</style>
