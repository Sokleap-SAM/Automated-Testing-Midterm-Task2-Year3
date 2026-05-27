<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { usePostsStore } from '@/stores/posts'
import { ApiError, type Comment } from '@/services/api'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const postsStore = usePostsStore()

const loadError = ref('')
const actionError = ref('')

const isEditing = ref(false)
const editTitle = ref('')
const editContent = ref('')

const editingCommentId = ref<string | null>(null)
const editCommentContent = ref('')

const newComment = ref('')
const submittingComment = ref(false)

const post = computed(() => postsStore.currentPost)
const isAuthor = computed(
  () => !!auth.username && post.value?.authorUsername === auth.username,
)
const userLike = computed(() =>
  post.value?.likes.find((l) => l.username === auth.username),
)

onMounted(async () => {
  try {
    await postsStore.fetchPost(route.params.id as string)
  } catch (e) {
    loadError.value = e instanceof ApiError && e.status === 404
      ? 'Post not found'
      : 'Failed to load post'
  }
})

function startEdit() {
  if (!post.value) return
  editTitle.value = post.value.title
  editContent.value = post.value.content
  isEditing.value = true
}

function cancelEdit() {
  isEditing.value = false
}

async function saveEdit() {
  actionError.value = ''
  try {
    await postsStore.updatePost(route.params.id as string, {
      title: editTitle.value,
      content: editContent.value,
    })
    isEditing.value = false
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to update post'
  }
}

async function handleDelete() {
  actionError.value = ''
  try {
    await postsStore.deletePost(route.params.id as string)
    await router.push('/posts')
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to delete post'
  }
}

async function handleLike() {
  actionError.value = ''
  try {
    await postsStore.addLike(route.params.id as string)
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to like post'
  }
}

async function handleUnlike() {
  if (!userLike.value) return
  actionError.value = ''
  try {
    await postsStore.removeLike(route.params.id as string, userLike.value.id)
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to unlike post'
  }
}

async function submitComment() {
  if (!newComment.value.trim()) return
  actionError.value = ''
  submittingComment.value = true
  try {
    await postsStore.addComment(route.params.id as string, newComment.value)
    newComment.value = ''
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to add comment'
  } finally {
    submittingComment.value = false
  }
}

function startEditComment(comment: Comment) {
  editingCommentId.value = comment.id
  editCommentContent.value = comment.content
}

function cancelEditComment() {
  editingCommentId.value = null
}

async function saveEditComment(commentId: string) {
  actionError.value = ''
  try {
    await postsStore.updateComment(
      route.params.id as string,
      commentId,
      editCommentContent.value,
    )
    editingCommentId.value = null
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to update comment'
  }
}

async function handleDeleteComment(commentId: string) {
  actionError.value = ''
  try {
    await postsStore.deleteComment(route.params.id as string, commentId)
  } catch (e) {
    actionError.value = e instanceof ApiError ? e.message : 'Failed to delete comment'
  }
}
</script>

<template>
  <div>
    <div v-if="loadError" role="alert" class="error-banner">
      <span class="error-icon">⚠️</span>
      <span data-testid="post-error">{{ loadError }}</span>
    </div>

    <article v-else-if="post" data-testid="post-detail" class="post-card">
      <div v-if="isEditing" data-testid="edit-post-form" class="edit-form">
        <h2>Edit post</h2>
        <input v-model="editTitle" data-testid="edit-title-input" placeholder="Title" />
        <textarea v-model="editContent" data-testid="edit-content-input" placeholder="Content" />
        <div class="form-actions">
          <button data-testid="save-edit-button" @click="saveEdit">Save</button>
          <button data-testid="cancel-edit-button" class="secondary" @click="cancelEdit">
            Cancel
          </button>
        </div>
      </div>

      <div v-else>
        <header class="post-header">
          <h1 data-testid="post-title">{{ post.title }}</h1>
          <div class="post-byline">
            <span class="author-avatar">{{ post.authorUsername[0]?.toUpperCase() }}</span>
            <span data-testid="post-author">by {{ post.authorUsername }}</span>
          </div>
        </header>
        <p data-testid="post-content" class="post-content">{{ post.content }}</p>
        <div v-if="isAuthor" data-testid="author-actions" class="author-actions">
          <button data-testid="edit-post-button" class="secondary" @click="startEdit">
            ✏️ Edit
          </button>
          <button data-testid="delete-post-button" class="danger" @click="handleDelete">
            🗑️ Delete
          </button>
        </div>
      </div>

      <p v-if="actionError" data-testid="action-error" role="alert">{{ actionError }}</p>
    </article>

    <section v-if="post" data-testid="likes-section" class="likes-section">
      <span class="likes-row">
        <span class="likes-icon">❤️</span>
        <span data-testid="likes-count">{{ post.likes.length }} likes</span>
      </span>
      <div v-if="auth.isLoggedIn" class="like-actions">
        <button v-if="!userLike" data-testid="like-button" @click="handleLike">
          ❤️ Like
        </button>
        <button v-else data-testid="unlike-button" class="secondary" @click="handleUnlike">
          💔 Unlike
        </button>
      </div>
    </section>

    <section v-if="post" data-testid="comments-section" class="comments-section">
      <div class="comments-header">
        <span class="comments-icon">💬</span>
        <h3>Comments ({{ post.comments.length }})</h3>
      </div>

      <div class="comments-list">
        <div
          v-for="comment in post.comments"
          :key="comment.id"
          data-testid="comment-item"
          class="comment-item"
        >
          <div v-if="editingCommentId === comment.id" data-testid="edit-comment-form" class="edit-comment">
            <input v-model="editCommentContent" data-testid="edit-comment-input" />
            <div class="form-actions">
              <button data-testid="save-comment-button" @click="saveEditComment(comment.id)">
                Save
              </button>
              <button data-testid="cancel-comment-button" class="secondary" @click="cancelEditComment">
                Cancel
              </button>
            </div>
          </div>
          <div v-else class="comment-display">
            <div class="comment-body">
              <span class="comment-avatar">{{ comment.authorUsername[0]?.toUpperCase() }}</span>
              <div class="comment-text">
                <span data-testid="comment-author" class="comment-author">
                  {{ comment.authorUsername }}:
                </span>
                <span data-testid="comment-content">{{ comment.content }}</span>
              </div>
            </div>
            <div v-if="auth.username && comment.authorUsername === auth.username" class="comment-actions">
              <button
                data-testid="edit-comment-button"
                class="link-button"
                @click="startEditComment(comment)"
              >
                Edit
              </button>
              <button
                data-testid="delete-comment-button"
                class="link-button danger-link"
                @click="handleDeleteComment(comment.id)"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      <p v-if="post.comments.length === 0" data-testid="no-comments" class="no-comments">
        No comments yet.
      </p>

      <div v-if="auth.isLoggedIn" data-testid="add-comment-form" class="add-comment">
        <textarea
          v-model="newComment"
          data-testid="comment-input"
          placeholder="Write a comment…"
        />
        <div class="form-actions">
          <button
            data-testid="submit-comment-button"
            :disabled="submittingComment"
            @click="submitComment"
          >
            {{ submittingComment ? 'Posting…' : 'Comment' }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.error-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-size: 1rem;
  padding: var(--space-5);
}

.error-icon {
  font-size: 1.5rem;
}

.post-card {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-4);
}

.post-header {
  margin-bottom: var(--space-4);
}

.post-header h1 {
  margin-bottom: var(--space-2);
}

.post-byline {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.author-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, var(--color-primary), #8b5cf6);
  color: white;
  border-radius: 50%;
  font-size: 0.8rem;
  font-weight: 700;
}

.post-content {
  font-size: 1.05rem;
  line-height: 1.7;
  white-space: pre-wrap;
  color: var(--color-text);
  margin-bottom: var(--space-4);
}

.author-actions {
  display: flex;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.edit-form h2 {
  margin: 0 0 var(--space-2) 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
}

.likes-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-4);
}

.likes-row {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 0.95rem;
  color: var(--color-text);
  font-weight: 500;
}

.likes-icon {
  font-size: 1.05rem;
}

.comments-header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.comments-icon {
  font-size: 1.1rem;
}

.comments-header h3 {
  margin: 0;
  padding: 0;
  border: none;
}

.comments-section {
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
}

.comments-section h3 {
  margin: 0;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.comment-item {
  padding: var(--space-3);
  background-color: var(--color-bg);
  border-radius: var(--radius-sm);
}

.comment-display {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-3);
}

.comment-body {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  flex: 1;
  min-width: 0;
}

.comment-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #8b5cf6, var(--color-primary));
  color: white;
  border-radius: 50%;
  font-size: 0.7rem;
  font-weight: 700;
  flex-shrink: 0;
}

.comment-text {
  flex: 1;
  font-size: 0.92rem;
  word-break: break-word;
}

.comment-author {
  font-weight: 600;
  color: var(--color-text);
  margin-right: var(--space-1);
}

.comment-actions {
  display: flex;
  gap: var(--space-2);
  flex-shrink: 0;
}

.edit-comment {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.link-button {
  padding: 2px 8px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--color-primary);
  background: transparent;
  border: none;
  box-shadow: none;
  cursor: pointer;
}

.link-button:hover:not(:disabled) {
  background: var(--color-primary-light);
  color: var(--color-primary-hover);
  transform: none;
  box-shadow: none;
}

.link-button.danger-link {
  color: var(--color-danger);
}

.link-button.danger-link:hover:not(:disabled) {
  background: #fef2f2;
  color: var(--color-danger-hover);
}

.no-comments {
  text-align: center;
  color: var(--color-text-light);
  font-style: italic;
  padding: var(--space-4) 0;
  margin: 0 0 var(--space-3) 0;
}

.add-comment {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}
</style>
