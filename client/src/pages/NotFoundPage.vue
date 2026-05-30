<template>
  <DefaultLayout>
    <div class="not-found">
      <h1>404</h1>
      <p>页面不存在</p>
      <router-link to="/" class="btn btn-primary">返回首页</router-link>
    </div>
  </DefaultLayout>
</template>

<script setup>
import DefaultLayout from '../layouts/DefaultLayout.vue';
</script>

<style scoped>
.not-found {
  text-align: center;
  padding: 80px 20px;
}

.not-found h1 {
  font-size: 72px;
  color: var(--color-primary);
}

.not-found p {
  font-size: 18px;
  color: var(--color-text-secondary);
  margin: 16px 0 32px;
}
</style>
