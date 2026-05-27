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
    <h1>Posts</h1>

    <div v-if="auth.isLoggedIn" data-testid="create-post-form">
      <h2>Create Post</h2>
      <input
        v-model="newTitle"
        data-testid="new-post-title"
        placeholder="Title"
      />
      <textarea
        v-model="newContent"
        data-testid="new-post-content"
        placeholder="Content"
      />
      <p v-if="createError" data-testid="create-error" role="alert">{{ createError }}</p>
      <button data-testid="create-post-button" :disabled="creating" @click="handleCreate">
        {{ creating ? 'Creating…' : 'Create Post' }}
      </button>
    </div>

    <p v-if="loadError" data-testid="load-error" role="alert">{{ loadError }}</p>

    <p v-if="postsStore.posts.length === 0 && !loadError" data-testid="empty-state">
      No posts yet. Be the first to post!
    </p>

    <div
      v-for="post in postsStore.posts"
      :key="post.id"
      data-testid="post-item"
      @click="goToPost(post.id)"
      style="cursor: pointer"
    >
      <h2 data-testid="post-title">{{ post.title }}</h2>
      <span data-testid="post-author">by {{ post.authorUsername }}</span>
      <span data-testid="post-likes-count"> · {{ post.likes.length }} likes</span>
      <span data-testid="post-comments-count"> · {{ post.comments.length }} comments</span>
    </div>
  </div>
</template>
