export interface User {
  id: string
  username: string
}

export interface Like {
  id: string
  userId: string
  username: string
  createdAt: string
}

export interface Comment {
  id: string
  content: string
  authorId: string
  authorUsername: string
  createdAt: string
  updatedAt: string
}

export interface Post {
  id: string
  title: string
  content: string
  authorId: string
  authorUsername: string
  likes: Like[]
  comments: Comment[]
  createdAt: string
  updatedAt: string
}

export const BASE_URL = 'http://localhost:3000'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  })
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { message?: string }
    throw new ApiError(res.status, body.message ?? 'Request failed')
  }
  return res.json() as Promise<T>
}

export const api = {
  register: (username: string, password: string) =>
    req<User>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),

  login: (username: string, password: string) =>
    req<{ token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),

  getPosts: () => req<Post[]>('/posts'),
  getPost: (id: string) => req<Post>(`/posts/${id}`),
  createPost: (data: { title: string; content: string }) =>
    req<Post>('/posts', { method: 'POST', body: JSON.stringify(data) }),
  updatePost: (id: string, data: { title?: string; content?: string }) =>
    req<Post>(`/posts/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deletePost: (id: string) =>
    req<{ message: string }>(`/posts/${id}`, { method: 'DELETE' }),

  addLike: (postId: string) =>
    req<Like>(`/posts/${postId}/likes`, { method: 'POST' }),
  removeLike: (postId: string, likeId: string) =>
    req<{ message: string }>(`/posts/${postId}/likes/${likeId}`, { method: 'DELETE' }),

  addComment: (postId: string, content: string) =>
    req<Comment>(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  updateComment: (postId: string, commentId: string, content: string) =>
    req<Comment>(`/posts/${postId}/comments/${commentId}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    }),
  deleteComment: (postId: string, commentId: string) =>
    req<{ message: string }>(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' }),
}
