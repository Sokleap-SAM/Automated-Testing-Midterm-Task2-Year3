import type { Page } from '@playwright/test'

export const API = 'http://localhost:3000'

// ── Fixtures ──────────────────────────────────────────────────────────────────

export const mockUser = { id: 'user-1', username: 'alice' }

export const mockPost = {
  id: 'post-1',
  title: 'Test Post',
  content: 'Test content',
  authorId: 'user-1',
  authorUsername: 'alice',
  likes: [],
  comments: [],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
}

export const mockPostByBob = {
  ...mockPost,
  id: 'post-2',
  title: "Bob's Post",
  authorId: 'user-2',
  authorUsername: 'bob',
}

export const mockLike = {
  id: 'like-1',
  userId: 'user-2',
  username: 'bob',
  createdAt: '2024-01-01T00:00:00.000Z',
}

export const mockOwnLike = {
  id: 'like-own',
  userId: 'user-1',
  username: 'alice',
  createdAt: '2024-01-01T00:00:00.000Z',
}

export const mockComment = {
  id: 'comment-1',
  content: 'Great post!',
  authorId: 'user-2',
  authorUsername: 'bob',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
}

export const mockOwnComment = {
  id: 'comment-own',
  content: 'My own comment',
  authorId: 'user-1',
  authorUsername: 'alice',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
}

// ── Auth helpers ───────────────────────────────────────────────────────────────

export async function setAuthState(page: Page, username = 'alice') {
  await page.addInitScript((u: string) => {
    localStorage.setItem('token', 'mock-token')
    localStorage.setItem('username', u)
  }, username)
}

// ── Route mock helpers ─────────────────────────────────────────────────────────

export async function mockGetPosts(page: Page, posts: unknown[] = [mockPost]) {
  await page.route(`${API}/posts`, (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ status: 200, json: posts })
    return route.continue()
  })
}

export async function mockGetPost(page: Page, post: unknown = mockPost) {
  await page.route(`${API}/posts/${(post as typeof mockPost).id}`, (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ status: 200, json: post })
    return route.continue()
  })
}
