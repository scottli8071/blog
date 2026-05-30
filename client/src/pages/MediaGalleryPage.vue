<template>
  <DefaultLayout>
    <div class="container">
      <h2 class="page-title">媒体画廊</h2>
      <div class="type-tabs">
        <button :class="['tab', { active: currentType === '' }]" @click="currentType = ''; fetchMedia()">全部</button>
        <button :class="['tab', { active: currentType === 'image' }]" @click="currentType = 'image'; fetchMedia()">图片</button>
        <button :class="['tab', { active: currentType === 'video' }]" @click="currentType = 'video'; fetchMedia()">视频</button>
        <button :class="['tab', { active: currentType === 'audio' }]" @click="currentType = 'audio'; fetchMedia()">音频</button>
      </div>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="mediaItems.length" class="media-grid">
        <div v-for="item in mediaItems" :key="item.id" class="media-card" @click="openViewer(item)">
          <div v-if="item.media_type === 'image'" class="media-thumb">
            <img :src="item.thumbnail_url || item.file_url" :alt="item.title || item.original_name" />
          </div>
          <div v-else-if="item.media_type === 'video'" class="media-thumb media-icon">
            <span>Video</span>
            <small>{{ item.original_name }}</small>
          </div>
          <div v-else class="media-thumb media-icon">
            <span>Audio</span>
            <small>{{ item.original_name }}</small>
          </div>
          <div class="media-info">
            <span class="media-name">{{ item.title || item.original_name }}</span>
          </div>
        </div>
      </div>
      <div v-else class="empty">暂无媒体文件</div>
      <div v-if="pagination && pagination.totalPages > 1" class="pagination">
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page <= 1" @click="fetchMedia(pagination.page - 1)">上一页</button>
        <span class="page-info">{{ pagination.page }} / {{ pagination.totalPages }}</span>
        <button class="btn btn-secondary btn-sm" :disabled="pagination.page >= pagination.totalPages" @click="fetchMedia(pagination.page + 1)">下一页</button>
      </div>

      <!-- Lightbox -->
      <div v-if="viewerItem" class="lightbox" @click.self="closeViewer">
        <div class="lightbox-content">
          <button class="lightbox-close" @click="closeViewer">&times;</button>
          <img v-if="viewerItem.media_type === 'image'" :src="viewerItem.file_url" :alt="viewerItem.title" />
          <video v-else-if="viewerItem.media_type === 'video'" controls :src="viewerItem.file_url" style="max-width: 100%"></video>
          <div v-else-if="viewerItem.media_type === 'audio'" class="audio-viewer">
            <p>{{ viewerItem.title || viewerItem.original_name }}</p>
            <audio controls :src="viewerItem.file_url" autoplay></audio>
          </div>
        </div>
      </div>
    </div>
  </DefaultLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import DefaultLayout from '../layouts/DefaultLayout.vue';
import { getMediaList } from '../api/media.js';

const mediaItems = ref([]);
const pagination = ref(null);
const loading = ref(false);
const currentType = ref('');
const viewerItem = ref(null);

onMounted(() => fetchMedia());

async function fetchMedia(page = 1) {
  loading.value = true;
  try {
    const params = { page, limit: 20 };
    if (currentType.value) params.type = currentType.value;
    const res = await getMediaList(params);
    mediaItems.value = res.data.data;
    pagination.value = res.data.pagination;
  } finally {
    loading.value = false;
  }
}

function openViewer(item) {
  viewerItem.value = item;
}

function closeViewer() {
  viewerItem.value = null;
}
</script>

<style scoped>
.page-title {
  font-size: 22px;
  margin-bottom: 16px;
}

.type-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.tab {
  padding: 6px 16px;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-bg);
  font-size: 14px;
  cursor: pointer;
}

.tab.active {
  background: var(--color-primary);
  color: #fff;
  border-color: var(--color-primary);
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.media-card {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.media-card:hover {
  box-shadow: var(--shadow-lg);
}

.media-thumb {
  height: 150px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.media-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media-icon {
  flex-direction: column;
  background: var(--color-bg-secondary);
  gap: 8px;
}

.media-icon span {
  font-weight: 600;
  color: var(--color-primary);
}

.media-icon small {
  font-size: 12px;
  color: var(--color-text-secondary);
  padding: 0 8px;
  text-align: center;
}

.media-info {
  padding: 8px 12px;
}

.media-name {
  font-size: 13px;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.lightbox {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.lightbox-content {
  position: relative;
  max-width: 90%;
  max-height: 90%;
}

.lightbox-content img {
  max-width: 100%;
  max-height: 80vh;
}

.lightbox-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: #fff;
  font-size: 32px;
  cursor: pointer;
}

.audio-viewer {
  background: var(--color-bg);
  padding: 40px;
  border-radius: var(--radius);
  text-align: center;
  min-width: 300px;
}

.audio-viewer p {
  margin-bottom: 16px;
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
</style>
