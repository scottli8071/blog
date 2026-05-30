<template>
  <AdminLayout>
    <div>
      <h2 class="page-title">站点设置</h2>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else class="settings-grid">
        <div class="settings-card">
          <h3>基本信息</h3>
          <div class="form-group">
            <label>站点标题</label>
            <input v-model="form.site_title" class="form-input" />
          </div>
          <div class="form-group">
            <label>站点描述</label>
            <input v-model="form.site_description" class="form-input" />
          </div>
          <div class="form-group">
            <label>每页文章数</label>
            <input v-model.number="form.posts_per_page" type="number" class="form-input" min="1" max="50" />
          </div>
        </div>
        <div class="settings-card">
          <h3>评论设置</h3>
          <div class="form-group">
            <label>同一IP每日最大评论数</label>
            <input v-model.number="form.comment_max_per_day" type="number" class="form-input" min="1" max="200" />
          </div>
          <div class="form-group">
            <label>评论最小字数</label>
            <input v-model.number="form.comment_min_length" type="number" class="form-input" min="1" max="10" />
          </div>
          <div class="form-group">
            <label>评论最大字数</label>
            <input v-model.number="form.comment_max_length" type="number" class="form-input" min="100" max="5000" />
          </div>
          <div class="form-group">
            <label>新评论需要审核</label>
            <select v-model="form.comment_need_approval" class="form-input">
              <option value="false">不需要（自动通过）</option>
              <option value="true">需要审核</option>
            </select>
          </div>
        </div>
        <div class="settings-card">
          <h3>上传限制</h3>
          <div class="form-group">
            <label>图片最大 (MB)</label>
            <input v-model.number="uploadMax.image" type="number" class="form-input" min="1" max="50" />
          </div>
          <div class="form-group">
            <label>视频最大 (MB)</label>
            <input v-model.number="uploadMax.video" type="number" class="form-input" min="10" max="500" />
          </div>
          <div class="form-group">
            <label>音频最大 (MB)</label>
            <input v-model.number="uploadMax.audio" type="number" class="form-input" min="1" max="100" />
          </div>
          <div class="form-group">
            <label>磁盘空间上限 (GB)</label>
            <input v-model.number="form.upload_total_max_gb" type="number" class="form-input" min="1" max="100" />
          </div>
        </div>
      </div>
      <button class="btn btn-primary" @click="handleSave" :disabled="saving" style="margin-top: 16px">
        {{ saving ? '保存中...' : '保存设置' }}
      </button>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getAllSettings, updateSettings } from '../api/settings.js';
import { useUiStore } from '../stores/ui.js';

const uiStore = useUiStore();
const loading = ref(false);
const saving = ref(false);

const form = reactive({
  site_title: '',
  site_description: '',
  posts_per_page: 10,
  comment_max_per_day: 20,
  comment_min_length: 2,
  comment_max_length: 1000,
  comment_need_approval: 'false',
  upload_max_image_size: 5242880,
  upload_max_video_size: 104857600,
  upload_max_audio_size: 20971520,
  upload_total_max_gb: 5,
});

const uploadMax = reactive({ image: 5, video: 100, audio: 20 });

onMounted(async () => {
  loading.value = true;
  try {
    const res = await getAllSettings();
    const settings = res.data.data;
    settings.forEach((s) => {
      if (s.key in form) form[s.key] = s.value;
    });
    uploadMax.image = Math.round(parseInt(form.upload_max_image_size) / 1024 / 1024);
    uploadMax.video = Math.round(parseInt(form.upload_max_video_size) / 1024 / 1024);
    uploadMax.audio = Math.round(parseInt(form.upload_max_audio_size) / 1024 / 1024);
  } finally {
    loading.value = false;
  }
});

async function handleSave() {
  saving.value = true;
  try {
    const updates = Object.entries(form).map(([key, value]) => ({ key, value: String(value) }));
    // MB -> bytes for upload limits
    updates.push({ key: 'upload_max_image_size', value: String(uploadMax.image * 1024 * 1024) });
    updates.push({ key: 'upload_max_video_size', value: String(uploadMax.video * 1024 * 1024) });
    updates.push({ key: 'upload_max_audio_size', value: String(uploadMax.audio * 1024 * 1024) });

    await updateSettings(updates);
    uiStore.addToast('设置已保存');
  } catch (err) {
    uiStore.addToast('保存失败', 'error');
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.page-title { font-size: 22px; margin-bottom: 20px; }

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

.settings-card {
  background: var(--color-bg);
  padding: 20px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.settings-card h3 {
  font-size: 16px;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
}
</style>
