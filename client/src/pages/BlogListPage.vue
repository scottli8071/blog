<template>
  <DefaultLayout>
    <div class="container blog-list">
      <div class="blog-main">
        <div class="search-bar">
          <input
            v-model="searchQuery"
            type="text"
            class="form-input"
            placeholder="搜索文章..."
            @keyup.enter="handleSearch"
          />
          <button class="btn btn-primary" @click="handleSearch">搜索</button>
        </div>
        <div v-if="loading" class="loading">加载中...</div>
        <div v-else-if="posts.length" class="posts-list">
          <router-link
            v-for="post in posts"
            :key="post.id"
            :to="`/blog/${post.slug}`"
            class="post-item"
          >
            <div class="post-item-body">
              <span v-if="post.category" class="post-category">{{ post.category.name }}</span>
              <h3>{{ post.title }}</h3>
              <p class="post-excerpt">{{ post.excerpt || '暂无摘要...' }}</p>
              <div class="post-meta">
                <span>{{ formatDate(post.published_at) }}</span>
                <span>{{ post.view_count }} 次浏览</span>
                <div class="post-tags">
                  <span v-for="tag in post.tags" :key="tag.id" class="tag">#{{ tag.name }}</span>
                </div>
              </div>
            </div>
          </router-link>
        </div>
        <div v-else class="empty">暂无文章</div>
        <div v-if="pagination && pagination.totalPages > 1" class="pagination">
          <button
            class="btn btn-secondary btn-sm"
            :disabled="pagination.page <= 1"
            @click="changePage(pagination.page - 1)"
          >上一页</button>
          <span class="page-info">{{ pagination.page }} / {{ pagination.totalPages }}</span>
          <button
            class="btn btn-secondary btn-sm"
            :disabled="pagination.page >= pagination.totalPages"
            @click="changePage(pagination.page + 1)"
          >下一页</button>
        </div>
      </div>
      <aside class="blog-sidebar">
        <div class="sidebar-section">
          <h4>分类</h4>
          <div v-if="categories.length" class="category-list">
            <a
              v-for="cat in categories"
              :key="cat.id"
              href="#"
              :class="{ active: currentCategory === cat.slug }"
              @click.prevent="filterByCategory(cat.slug)"
            >
              {{ cat.name }} ({{ cat.post_count || 0 }})
            </a>
          </div>
          <div v-else class="sidebar-empty">暂无分类</div>
        </div>
        <div class="sidebar-section">
          <h4>标签</h4>
          <div v-if="tags.length" class="tag-cloud">
            <a
              v-for="tag in tags"
              :key="tag.id"
              href="#"
              :class="{ active: currentTag === tag.slug }"
              @click.prevent="filterByTag(tag.slug)"
            >#{{ tag.name }}</a>
          </div>
          <div v-else class="sidebar-empty">暂无标签</div>
        </div>
      </aside>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { getPosts } from '../api/posts.js';
import { getCategories, getTags } from '../api/categories.js';

const route = useRoute();
const router = useRouter();

const posts = ref([]);
const categories = ref([]);
const tags = ref([]);
const pagination = ref(null);
const loading = ref(false);
const searchQuery = ref('');
const currentCategory = ref('');
const currentTag = ref('');

onMounted(async () => {
  currentCategory.value = route.query.category || '';
  currentTag.value = route.query.tag || '';
  searchQuery.value = route.query.search || '';
  await Promise.all([fetchPosts(), fetchCategories(), fetchTags()]);
});

async function fetchPosts(page = 1) {
  loading.value = true;
  try {
    const params = { page, limit: 10 };
    if (currentCategory.value) params.category = currentCategory.value;
    if (currentTag.value) params.tag = currentTag.value;
    if (searchQuery.value) params.search = searchQuery.value;
    const res = await getPosts(params);
    posts.value = res.data.data;
    pagination.value = res.data.pagination;
  } finally {
    loading.value = false;
  }
}

async function fetchCategories() {
  try {
    const res = await getCategories();
    categories.value = res.data.data;
  } catch {}
}

async function fetchTags() {
  try {
    const res = await getTags();
    tags.value = res.data.data;
  } catch {}
}

function changePage(page) {
  fetchPosts(page);
  window.scrollTo(0, 0);
}

function handleSearch() {
  fetchPosts(1);
}

function filterByCategory(slug) {
  currentCategory.value = currentCategory.value === slug ? '' : slug;
  currentTag.value = '';
  fetchPosts(1);
}

function filterByTag(slug) {
  currentTag.value = currentTag.value === slug ? '' : slug;
  currentCategory.value = '';
  fetchPosts(1);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN');
}
</script>

<style scoped>
.blog-list {
  display: flex;
  gap: 24px;
}

.blog-main {
  flex: 1;
  min-width: 0;
}

.blog-sidebar {
  width: 260px;
  flex-shrink: 0;
}

.search-bar {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.search-bar .form-input {
  flex: 1;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.post-item {
  background: var(--color-bg);
  padding: 20px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  display: block;
  color: inherit;
  transition: box-shadow 0.2s;
}

.post-item:hover {
  box-shadow: var(--shadow-lg);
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

.post-item h3 {
  font-size: 18px;
  margin-bottom: 8px;
}

.post-excerpt {
  color: var(--color-text-secondary);
  font-size: 14px;
  margin-bottom: 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.post-meta {
  font-size: 13px;
  color: var(--color-text-secondary);
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.post-tags .tag {
  margin-right: 6px;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 24px;
}

.page-info {
  font-size: 14px;
  color: var(--color-text-secondary);
}

.sidebar-section {
  background: var(--color-bg);
  padding: 16px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin-bottom: 16px;
}

.sidebar-section h4 {
  font-size: 15px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
}

.category-list a,
.tag-cloud a {
  display: inline-block;
  margin-right: 8px;
  margin-bottom: 6px;
  font-size: 13px;
  color: var(--color-text-secondary);
  padding: 2px 6px;
  border-radius: 4px;
}

.category-list a:hover,
.tag-cloud a:hover,
.category-list a.active,
.tag-cloud a.active {
  background: rgba(37, 99, 235, 0.1);
  color: var(--color-primary);
}

.sidebar-empty {
  font-size: 13px;
  color: var(--color-text-secondary);
}

@media (max-width: 768px) {
  .blog-list {
    flex-direction: column;
  }
  .blog-sidebar {
    width: 100%;
  }
}
</style>
