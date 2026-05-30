<template>
  <footer class="footer">
    <div class="container">
      <p>&copy; {{ year }} 我的个人博客. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear();
</script>

<style scoped>
.footer {
  background: var(--color-bg);
  border-top: 1px solid var(--color-border);
  padding: 24px 0;
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 14px;
  margin-top: auto;
}
</style>
