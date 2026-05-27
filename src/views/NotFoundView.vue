<script setup lang="ts"></script>

<template>
  <div data-testid="not-found-page">
    <h1 data-testid="not-found-heading">404 – Page Not Found</h1>
    <p data-testid="not-found-message">The page you're looking for doesn't exist.</p>
    <router-link data-testid="go-home-link" to="/posts">Go to Posts</router-link>
  </div>
</template>
