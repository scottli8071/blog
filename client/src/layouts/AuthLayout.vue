<template>
  <div class="auth-layout">
    <div class="auth-card">
      <h1 class="auth-title">管理员登录</h1>
      <slot />
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg-secondary);
}

.auth-card {
  background: var(--color-bg);
  padding: 40px;
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  width: 100%;
  max-width: 400px;
}

.auth-title {
  text-align: center;
  margin-bottom: 24px;
  font-size: 22px;
  color: var(--color-text);
}
</style>
