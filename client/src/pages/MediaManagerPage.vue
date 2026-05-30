<template>
  <AdminLayout>
    <div>
      <div class="dashboard-header">
        <h2 class="page-title">媒体管理</h2>
      </div>
      <div class="upload-zone" @dragover.prevent @drop.prevent="handleDrop">
        <p>拖拽文件到这里上传，或点击选择文件</p>
        <input type="file" multiple accept="image/*,video/*,audio/*" @change="handleUpload" ref="fileInput" style="display: none" />
        <button class="btn btn-primary" @click="$refs.fileInput.click()">选择文件</button>
        <div v-if="uploadProgress" class="upload-progress">上传中...</div>
      </div>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="mediaItems.length" class="media-grid">
        <div v-for="item in mediaItems" :key="item.id" class="media-card">
          <div v-if="item.media_type === 'image'" class="media-thumb">
            <img :src="item.thumbnail_url || item.file_url" :alt="item.original_name" />
          </div>
          <div v-else class="media-thumb media-icon">
            <span>{{ item.media_type }}</span>
          </div>
          <div class="media-info">
            <span class="media-name">{{ item.original_name }}</span>
            <span class="media-size">{{ formatSize(item.file_size) }}</span>
          </div>
          <button class="btn btn-sm btn-danger delete-btn" @click="handleDelete(item.id)">删除</button>
        </div>
      </div>
      <div v-else class="empty">暂无媒体文件</div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getMediaList, uploadMedia, deleteMedia } from '../api/media.js';
import { useUiStore } from '../stores/ui.js';

const uiStore = useUiStore();
const mediaItems = ref([]);
const loading = ref(false);
const uploadProgress = ref(false);

onMounted(() => fetchMedia());

async function fetchMedia() {
  loading.value = true;
  try {
    const res = await getMediaList({ limit: 50 });
    mediaItems.value = res.data.data;
  } finally {
    loading.value = false;
  }
}

async function handleUpload(event) {
  const files = event.target.files;
  if (!files.length) return;
  await doUpload(files);
  event.target.value = '';
}

async function handleDrop(event) {
  const files = event.dataTransfer.files;
  if (!files.length) return;
  await doUpload(files);
}

async function doUpload(files) {
  uploadProgress.value = true;
  try {
    const formData = new FormData();
    for (const file of files) {
      formData.append('files', file);
    }
    await uploadMedia(formData);
    uiStore.addToast(`成功上传 ${files.length} 个文件`);
    fetchMedia();
  } catch (err) {
    uiStore.addToast(err.response?.data?.message || '上传失败', 'error');
  } finally {
    uploadProgress.value = false;
  }
}

async function handleDelete(id) {
  if (!confirm('确定要删除这个文件吗？')) return;
  try {
    await deleteMedia(id);
    uiStore.addToast('文件已删除');
    fetchMedia();
  } catch (err) {
    uiStore.addToast('删除失败', 'error');
  }
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}
</script>

<style scoped>
.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title { font-size: 22px; }

.upload-zone {
  background: var(--color-bg);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius);
  padding: 40px;
  text-align: center;
  margin-bottom: 24px;
  color: var(--color-text-secondary);
}

.upload-zone p { margin-bottom: 12px; }

.upload-progress { margin-top: 8px; color: var(--color-primary); font-size: 14px; }

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.media-card {
  background: var(--color-bg);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
  position: relative;
}

.media-thumb {
  height: 120px;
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
  background: var(--color-bg-secondary);
  font-weight: 600;
  color: var(--color-primary);
  text-transform: uppercase;
  font-size: 13px;
}

.media-info {
  padding: 8px 12px;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.media-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 60%;
}

.delete-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.media-card:hover .delete-btn {
  opacity: 1;
}
</style>
