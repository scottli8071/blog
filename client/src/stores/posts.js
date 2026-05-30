import { defineStore } from 'pinia';
import { ref } from 'vue';
import { getPosts, getPost, getAllPosts, createPost, updatePost, deletePost } from '../api/posts.js';

export const usePostsStore = defineStore('posts', () => {
  const posts = ref([]);
  const currentPost = ref(null);
  const pagination = ref(null);
  const loading = ref(false);

  async function fetchPosts(params = {}) {
    loading.value = true;
    try {
      const res = await getPosts(params);
      posts.value = res.data.data;
      pagination.value = res.data.pagination;
      return res.data;
    } finally {
      loading.value = false;
    }
  }

  async function fetchPost(slug) {
    loading.value = true;
    try {
      const res = await getPost(slug);
      currentPost.value = res.data.data;
      return res.data.data;
    } finally {
      loading.value = false;
    }
  }

  async function fetchAllPosts(params = {}) {
    loading.value = true;
    try {
      const res = await getAllPosts(params);
      posts.value = res.data.data;
      pagination.value = res.data.pagination;
      return res.data;
    } finally {
      loading.value = false;
    }
  }

  async function create(data) {
    const res = await createPost(data);
    return res.data;
  }

  async function update(id, data) {
    const res = await updatePost(id, data);
    return res.data;
  }

  async function remove(id) {
    const res = await deletePost(id);
    return res.data;
  }

  return { posts, currentPost, pagination, loading, fetchPosts, fetchPost, fetchAllPosts, create, update, remove };
});
