import { ref } from 'vue'
import { defineStore } from 'pinia'
import { api, type Comment, type Like, type Post } from '@/services/api'

export const usePostsStore = defineStore('posts', () => {
  const posts = ref<Post[]>([])
  const currentPost = ref<Post | null>(null)

  async function fetchPosts() {
    posts.value = await api.getPosts()
  }

  async function fetchPost(id: string) {
    currentPost.value = await api.getPost(id)
  }

  async function createPost(data: { title: string; content: string }) {
    const post = await api.createPost(data)
    posts.value.unshift(post)
    return post
  }

  async function updatePost(id: string, data: { title?: string; content?: string }) {
    const updated = await api.updatePost(id, data)
    if (currentPost.value?.id === id) currentPost.value = updated
    return updated
  }

  async function deletePost(id: string) {
    await api.deletePost(id)
    posts.value = posts.value.filter((p) => p.id !== id)
    currentPost.value = null
  }

  async function addLike(postId: string): Promise<Like> {
    const like = await api.addLike(postId)
    if (currentPost.value?.id === postId) currentPost.value.likes.push(like)
    return like
  }

  async function removeLike(postId: string, likeId: string) {
    await api.removeLike(postId, likeId)
    if (currentPost.value?.id === postId)
      currentPost.value.likes = currentPost.value.likes.filter((l) => l.id !== likeId)
  }

  async function addComment(postId: string, content: string): Promise<Comment> {
    const comment = await api.addComment(postId, content)
    if (currentPost.value?.id === postId) currentPost.value.comments.push(comment)
    return comment
  }

  async function updateComment(
    postId: string,
    commentId: string,
    content: string,
  ): Promise<Comment> {
    const updated = await api.updateComment(postId, commentId, content)
    if (currentPost.value?.id === postId) {
      const idx = currentPost.value.comments.findIndex((c) => c.id === commentId)
      if (idx !== -1) currentPost.value.comments[idx] = updated
    }
    return updated
  }

  async function deleteComment(postId: string, commentId: string) {
    await api.deleteComment(postId, commentId)
    if (currentPost.value?.id === postId)
      currentPost.value.comments = currentPost.value.comments.filter((c) => c.id !== commentId)
  }

  return {
    posts,
    currentPost,
    fetchPosts,
    fetchPost,
    createPost,
    updatePost,
    deletePost,
    addLike,
    removeLike,
    addComment,
    updateComment,
    deleteComment,
  }
})
