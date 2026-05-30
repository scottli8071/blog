<template>
  <AdminLayout>
    <div class="editor-page">
      <h2 class="page-title">{{ isEdit ? '编辑文章' : '写文章' }}</h2>
      <div class="editor-form">
        <div class="form-group">
          <label>标题</label>
          <input v-model="form.title" class="form-input" placeholder="请输入文章标题" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>分类</label>
            <select v-model="form.category_id" class="form-input">
              <option :value="null">无分类</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="form.status" class="form-input">
              <option value="draft">草稿</option>
              <option value="published">发布</option>
            </select>
          </div>
          <div class="form-group">
            <label>推荐</label>
            <select v-model="form.is_featured" class="form-input">
              <option :value="false">否</option>
              <option :value="true">是</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>标签</label>
          <div class="tag-selector">
            <span
              v-for="tag in tags"
              :key="tag.id"
              :class="['tag-chip', { active: form.tag_ids.includes(tag.id) }]"
              @click="toggleTag(tag.id)"
            >#{{ tag.name }}</span>
          </div>
        </div>
        <div class="form-group">
          <label>内容</label>
          <div class="quill-wrapper">
            <QuillEditor
              v-model:content="form.content"
              content-type="html"
              :toolbar="toolbarOptions"
              theme="snow"
            />
          </div>
        </div>
        <div class="form-group">
          <label>摘要</label>
          <textarea v-model="form.excerpt" class="form-input" placeholder="文章摘要（选填）" rows="2"></textarea>
        </div>
        <div class="form-group">
          <label>封面图 URL</label>
          <input v-model="form.cover_image_url" class="form-input" placeholder="封面图片链接（选填）" />
        </div>
        <div class="form-actions">
          <button class="btn btn-primary" @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '保存中...' : (isEdit ? '更新文章' : '发布文章') }}
          </button>
          <button class="btn btn-secondary" @click="handleDraft" :disabled="submitting">
            {{ submitting ? '保存中...' : '保存草稿' }}
          </button>
          <button class="btn btn-secondary" @click="$router.back()">取消</button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { QuillEditor } from '@vueup/vue-quill';
import '@vueup/vue-quill/dist/vue-quill.snow.css';
import AdminLayout from '../layouts/AdminLayout.vue';
import { getPost, createPost, updatePost } from '../api/posts.js';
import { getCategories, getTags } from '../api/categories.js';
import { useUiStore } from '../stores/ui.js';

const route = useRoute();
const router = useRouter();
const uiStore = useUiStore();

const isEdit = computed(() => !!route.params.id);
const categories = ref([]);
const tags = ref([]);
const submitting = ref(false);

const form = ref({
  title: '',
  content: '',
  excerpt: '',
  category_id: null,
  tag_ids: [],
  status: 'draft',
  cover_image_url: '',
  is_featured: false,
});

const toolbarOptions = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'code-block'],
  ['link', 'image'],
  [{ color: [] }, { align: [] }],
  ['clean'],
];

onMounted(async () => {
  const [catRes, tagRes] = await Promise.all([getCategories(), getTags()]);
  categories.value = catRes.data.data;
  tags.value = tagRes.data.data;

  if (isEdit.value) {
    try {
      const res = await getPost(route.params.id);
      const post = res.data.data;
      form.value = {
        title: post.title,
        content: post.content,
        excerpt: post.excerpt || '',
        category_id: post.category_id,
        tag_ids: post.tags ? post.tags.map((t) => t.id) : [],
        status: post.status,
        cover_image_url: post.cover_image_url || '',
        is_featured: post.is_featured,
      };
    } catch {
      uiStore.addToast('文章加载失败', 'error');
    }
  }
});

function toggleTag(tagId) {
  const idx = form.value.tag_ids.indexOf(tagId);
  if (idx >= 0) {
    form.value.tag_ids.splice(idx, 1);
  } else {
    form.value.tag_ids.push(tagId);
  }
}

async function handleSubmit() {
  await savePost(form.value.status === 'draft' ? 'published' : form.value.status);
}

async function handleDraft() {
  await savePost('draft');
}

async function savePost(status) {
  if (!form.value.title.trim()) {
    uiStore.addToast('请输入标题', 'error');
    return;
  }
  if (!form.value.content.trim()) {
    uiStore.addToast('请输入内容', 'error');
    return;
  }

  submitting.value = true;
  try {
    const data = { ...form.value, status };
    if (isEdit.value) {
      await updatePost(route.params.id, data);
      uiStore.addToast('文章更新成功');
    } else {
      await createPost(data);
      uiStore.addToast('文章创建成功');
    }
    router.push('/admin/posts');
  } catch (err) {
    uiStore.addToast(err.response?.data?.message || '保存失败', 'error');
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.editor-page {
  max-width: 900px;
}

.page-title {
  font-size: 22px;
  margin-bottom: 24px;
}

.editor-form {
  background: var(--color-bg);
  padding: 24px;
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-row .form-group {
  flex: 1;
}

.tag-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-chip {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 13px;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition: all 0.2s;
}

.tag-chip:hover,
.tag-chip.active {
  background: rgba(37, 99, 235, 0.1);
  color: var(--color-primary);
}

.quill-wrapper {
  min-height: 300px;
}

.quill-wrapper :deep(.ql-editor) {
  min-height: 250px;
  font-size: 15px;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}
</style>
