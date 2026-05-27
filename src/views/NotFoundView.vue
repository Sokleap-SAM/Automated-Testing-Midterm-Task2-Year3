<script setup lang="ts"></script>

<template>
  <div data-testid="not-found-page" class="not-found">
    <div class="not-found-emoji">🔍</div>
    <h1 data-testid="not-found-heading">404 – Page Not Found</h1>
    <p data-testid="not-found-message" class="not-found-message">
      The page you're looking for doesn't exist.
    </p>
    <router-link data-testid="go-home-link" to="/posts" class="home-link">
      ← Go to Posts
    </router-link>
  </div>
</template>

<style scoped>
.not-found {
  text-align: center;
  padding: var(--space-8) var(--space-4);
  max-width: 480px;
  margin: var(--space-8) auto;
}

.not-found-emoji {
  font-size: 4rem;
  margin-bottom: var(--space-4);
}

.not-found h1 {
  font-size: 1.75rem;
  margin-bottom: var(--space-2);
}

.not-found-message {
  color: var(--color-text-muted);
  font-size: 1rem;
  margin-bottom: var(--space-5);
}

.home-link {
  display: inline-block;
  padding: var(--space-3) var(--space-5);
  background-color: var(--color-primary);
  color: white;
  border-radius: var(--radius-sm);
  font-weight: 600;
  transition: all 0.15s ease;
}

.home-link:hover {
  background-color: var(--color-primary-hover);
  color: white;
  transform: translateY(-1px);
  box-shadow: var(--shadow);
}
</style>
