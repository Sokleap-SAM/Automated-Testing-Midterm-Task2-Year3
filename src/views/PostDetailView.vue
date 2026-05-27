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

// Edit post
const isEditing = ref(false)
const editTitle = ref('')
const editContent = ref('')

// Edit comment
const editingCommentId = ref<string | null>(null)
const editCommentContent = ref('')

// New comment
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
    <div v-if="loadError" data-testid="post-error" role="alert">{{ loadError }}</div>

    <div v-else-if="post" data-testid="post-detail">
      <!-- Edit form -->
      <div v-if="isEditing" data-testid="edit-post-form">
        <input v-model="editTitle" data-testid="edit-title-input" />
        <textarea v-model="editContent" data-testid="edit-content-input" />
        <button data-testid="save-edit-button" @click="saveEdit">Save</button>
        <button data-testid="cancel-edit-button" @click="cancelEdit">Cancel</button>
      </div>

      <!-- Post display -->
      <div v-else>
        <h1 data-testid="post-title">{{ post.title }}</h1>
        <p data-testid="post-author">by {{ post.authorUsername }}</p>
        <p data-testid="post-content">{{ post.content }}</p>
        <div v-if="isAuthor" data-testid="author-actions">
          <button data-testid="edit-post-button" @click="startEdit">Edit</button>
          <button data-testid="delete-post-button" @click="handleDelete">Delete</button>
        </div>
      </div>

      <p v-if="actionError" data-testid="action-error" role="alert">{{ actionError }}</p>

      <!-- Likes -->
      <div data-testid="likes-section">
        <span data-testid="likes-count">{{ post.likes.length }} likes</span>
        <div v-if="auth.isLoggedIn">
          <button v-if="!userLike" data-testid="like-button" @click="handleLike">Like</button>
          <button v-else data-testid="unlike-button" @click="handleUnlike">Unlike</button>
        </div>
      </div>

      <!-- Comments -->
      <div data-testid="comments-section">
        <h3>Comments ({{ post.comments.length }})</h3>

        <div
          v-for="comment in post.comments"
          :key="comment.id"
          data-testid="comment-item"
        >
          <div v-if="editingCommentId === comment.id" data-testid="edit-comment-form">
            <input
              v-model="editCommentContent"
              data-testid="edit-comment-input"
            />
            <button data-testid="save-comment-button" @click="saveEditComment(comment.id)">
              Save
            </button>
            <button data-testid="cancel-comment-button" @click="cancelEditComment">
              Cancel
            </button>
          </div>
          <div v-else>
            <span data-testid="comment-author">{{ comment.authorUsername }}: </span>
            <span data-testid="comment-content">{{ comment.content }}</span>
            <div v-if="auth.username && comment.authorUsername === auth.username">
              <button
                data-testid="edit-comment-button"
                @click="startEditComment(comment)"
              >
                Edit
              </button>
              <button
                data-testid="delete-comment-button"
                @click="handleDeleteComment(comment.id)"
              >
                Delete
              </button>
            </div>
          </div>
        </div>

        <p v-if="post.comments.length === 0" data-testid="no-comments">No comments yet.</p>

        <div v-if="auth.isLoggedIn" data-testid="add-comment-form">
          <textarea
            v-model="newComment"
            data-testid="comment-input"
            placeholder="Write a comment…"
          />
          <button
            data-testid="submit-comment-button"
            :disabled="submittingComment"
            @click="submitComment"
          >
            Comment
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
