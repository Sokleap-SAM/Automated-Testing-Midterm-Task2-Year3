<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { ApiError } from '@/services/api'

const router = useRouter()
const auth = useAuthStore()
const postsStore = usePostsStore()

const newTitle = ref('')
const newContent = ref('')
const createError = ref('')
const loadError = ref('')
const creating = ref(false)

onMounted(async () => {
  try {
    await postsStore.fetchPosts()
  } catch {
    loadError.value = 'Failed to load posts'
  }
})

async function handleCreate() {
  createError.value = ''
  creating.value = true
  try {
    await postsStore.createPost({ title: newTitle.value, content: newContent.value })
    newTitle.value = ''
    newContent.value = ''
  } catch (e) {
    createError.value = e instanceof ApiError ? e.message : 'Failed to create post'
  } finally {
    creating.value = false
  }
}

function goToPost(id: string) {
  router.push(`/posts/${id}`)
}
</script>

<template>
  <div data-testid="posts-page">
    <header class="page-header">
      <h1>Feed</h1>
      <p class="page-subtitle">Latest posts from the community</p>
    </header>

    <section v-if="auth.isLoggedIn" data-testid="create-post-form" class="create-card">
      <h2>Share something</h2>
      <input
        v-model="newTitle"
        data-testid="new-post-title"
        placeholder="Title"
      />
      <textarea
        v-model="newContent"
        data-testid="new-post-content"
        placeholder="What's on your mind?"
      />
      <p v-if="createError" data-testid="create-error" role="alert">{{ createError }}</p>
      <div class="create-actions">
        <button data-testid="create-post-button" :disabled="creating" @click="handleCreate">
          {{ creating ? 'Posting…' : 'Post' }}
        </button>
      </div>
    </section>

    <p v-if="loadError" data-testid="load-error" role="alert">{{ loadError }}</p>

    <div
      v-if="postsStore.posts.length === 0 && !loadError"
      data-testid="empty-state"
      class="empty-state"
    >
      <div class="empty-icon">📭</div>
      <h3>No posts yet</h3>
      <p>Be the first to share something with the community!</p>
    </div>

    <div class="posts-list">
      <article
        v-for="post in postsStore.posts"
        :key="post.id"
        data-testid="post-item"
        class="post-card"
        @click="goToPost(post.id)"
      >
        <h2 data-testid="post-title" class="post-card-title">{{ post.title }}</h2>
        <div class="post-meta">
          <span class="meta-author">
            <span class="meta-avatar">{{ post.authorUsername[0]?.toUpperCase() }}</span>
            <span data-testid="post-author">by {{ post.authorUsername }}</span>
          </span>
          <span class="meta-stats">
            <span class="stat">
              <span class="stat-icon">❤</span>
              <span data-testid="post-likes-count">· {{ post.likes.length }} likes</span>
            </span>
            <span class="stat">
              <span class="stat-icon">💬</span>
              <span data-testid="post-comments-count">· {{ post.comments.length }} comments</span>
            </span>
          </span>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.page-header {
  margin-bottom: var(--space-6);
}

.page-header h1 {
  margin-bottom: var(--space-1);
}

.page-subtitle {
  color: var(--color-text-muted);
  margin: 0;
}

.create-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.create-card h2 {
  margin: 0;
  font-size: 1.05rem;
}

.create-actions {
  display: flex;
  justify-content: flex-end;
}

.empty-state {
  text-align: center;
  padding: var(--space-8) var(--space-4);
  background-color: var(--color-surface);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius);
  color: var(--color-text-muted);
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: var(--space-3);
}

.empty-state h3 {
  color: var(--color-text);
  margin-bottom: var(--space-1);
}

.empty-state p {
  margin: 0;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.post-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: all 0.15s ease;
}

.post-card:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow);
  transform: translateY(-1px);
}

.post-card-title {
  margin-bottom: var(--space-3);
  font-size: 1.15rem;
  color: var(--color-text);
}

.post-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.meta-author {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.meta-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, var(--color-primary), #8b5cf6);
  color: white;
  border-radius: 50%;
  font-size: 0.7rem;
  font-weight: 700;
}

.meta-stats {
  display: inline-flex;
  gap: var(--space-3);
}

.stat {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}

.stat-icon {
  font-size: 0.95rem;
}
</style>
