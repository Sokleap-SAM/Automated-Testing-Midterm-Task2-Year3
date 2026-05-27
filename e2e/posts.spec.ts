import { test, expect } from '@playwright/test'
import { API, mockPost, mockPostByBob, setAuthState, mockGetPosts, mockGetPost } from './helpers'

test.describe('Posts', () => {
  test.describe('Posts list page', () => {
    test('displays a list of posts', async ({ page }) => {
      await mockGetPosts(page, [mockPost, mockPostByBob])
      await page.goto('/posts')

      const items = page.locator('[data-testid="post-item"]')
      await expect(items).toHaveCount(2)
      await expect(items.first().locator('[data-testid="post-title"]')).toHaveText('Test Post')
      await expect(items.first().locator('[data-testid="post-author"]')).toHaveText('by alice')
    })

    test('shows empty state when there are no posts', async ({ page }) => {
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await expect(page.locator('[data-testid="empty-state"]')).toBeVisible()
    })

    test('shows load error when API returns an error', async ({ page }) => {
      await page.route(`${API}/posts`, (route) =>
        route.fulfill({ status: 500, json: { message: 'Server error' } }),
      )
      await page.goto('/posts')
      await expect(page.locator('[data-testid="load-error"]')).toBeVisible()
    })

    test('displays likes and comments counts per post', async ({ page }) => {
      const postWithStats = {
        ...mockPost,
        likes: [{ id: 'l1', userId: 'u2', username: 'bob', createdAt: '2024-01-01T00:00:00.000Z' }],
        comments: [
          {
            id: 'c1',
            content: 'hi',
            authorId: 'u2',
            authorUsername: 'bob',
            createdAt: '2024-01-01T00:00:00.000Z',
            updatedAt: '2024-01-01T00:00:00.000Z',
          },
        ],
      }
      await mockGetPosts(page, [postWithStats])
      await page.goto('/posts')

      await expect(page.locator('[data-testid="post-likes-count"]')).toHaveText('· 1 likes')
      await expect(page.locator('[data-testid="post-comments-count"]')).toHaveText('· 1 comments')
    })

    test('shows create post form when logged in', async ({ page }) => {
      await setAuthState(page)
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await expect(page.locator('[data-testid="create-post-form"]')).toBeVisible()
    })

    test('hides create post form when not logged in', async ({ page }) => {
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await expect(page.locator('[data-testid="create-post-form"]')).not.toBeVisible()
    })

    test('creates a new post and shows it in the list', async ({ page }) => {
      await setAuthState(page)
      await mockGetPosts(page, [])

      const createdPost = { ...mockPost, id: 'new-1', title: 'My New Post', content: 'Hello' }
      await page.route(`${API}/posts`, (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({ status: 201, json: createdPost })
        }
        return route.continue()
      })

      await page.goto('/posts')
      await page.fill('[data-testid="new-post-title"]', 'My New Post')
      await page.fill('[data-testid="new-post-content"]', 'Hello')
      await page.click('[data-testid="create-post-button"]')

      await expect(page.locator('[data-testid="post-item"]')).toHaveCount(1)
      await expect(page.locator('[data-testid="post-title"]')).toHaveText('My New Post')
    })

    test('clears create form fields after successful creation', async ({ page }) => {
      await setAuthState(page)
      await mockGetPosts(page, [])

      const createdPost = { ...mockPost, id: 'new-1', title: 'New Post', content: 'Content' }
      await page.route(`${API}/posts`, (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({ status: 201, json: createdPost })
        }
        return route.continue()
      })

      await page.goto('/posts')
      await page.fill('[data-testid="new-post-title"]', 'New Post')
      await page.fill('[data-testid="new-post-content"]', 'Content')
      await page.click('[data-testid="create-post-button"]')

      await expect(page.locator('[data-testid="new-post-title"]')).toHaveValue('')
      await expect(page.locator('[data-testid="new-post-content"]')).toHaveValue('')
    })

    test('shows create error when post creation fails', async ({ page }) => {
      await setAuthState(page)
      await mockGetPosts(page, [])
      await page.route(`${API}/posts`, (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({ status: 400, json: { message: 'Title is required' } })
        }
        return route.continue()
      })

      await page.goto('/posts')
      await page.click('[data-testid="create-post-button"]')

      await expect(page.locator('[data-testid="create-error"]')).toBeVisible()
    })

    test('clicking a post navigates to post detail page', async ({ page }) => {
      await mockGetPosts(page, [mockPost])
      await mockGetPost(page, mockPost)
      await page.goto('/posts')
      await page.click('[data-testid="post-item"]')
      await expect(page).toHaveURL(`/posts/${mockPost.id}`)
    })
  })

  test.describe('Post detail page', () => {
    test('displays post title, author, and content', async ({ page }) => {
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await expect(page.locator('[data-testid="post-title"]')).toHaveText('Test Post')
      await expect(page.locator('[data-testid="post-author"]')).toHaveText('by alice')
      await expect(page.locator('[data-testid="post-content"]')).toHaveText('Test content')
    })

    test('shows edit and delete buttons for the post author', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await expect(page.locator('[data-testid="author-actions"]')).toBeVisible()
      await expect(page.locator('[data-testid="edit-post-button"]')).toBeVisible()
      await expect(page.locator('[data-testid="delete-post-button"]')).toBeVisible()
    })

    test('hides edit and delete buttons for non-author', async ({ page }) => {
      await setAuthState(page, 'bob')
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await expect(page.locator('[data-testid="author-actions"]')).not.toBeVisible()
    })

    test('hides edit and delete buttons when not logged in', async ({ page }) => {
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await expect(page.locator('[data-testid="author-actions"]')).not.toBeVisible()
    })

    test('clicking edit shows form pre-filled with current values', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await page.click('[data-testid="edit-post-button"]')

      await expect(page.locator('[data-testid="edit-post-form"]')).toBeVisible()
      await expect(page.locator('[data-testid="edit-title-input"]')).toHaveValue('Test Post')
      await expect(page.locator('[data-testid="edit-content-input"]')).toHaveValue('Test content')
    })

    test('saving edit updates the displayed post', async ({ page }) => {
      await setAuthState(page, 'alice')
      const updatedPost = { ...mockPost, title: 'Updated Title', content: 'Updated content' }
      await page.route(`${API}/posts/${mockPost.id}`, (route) => {
        const method = route.request().method()
        if (method === 'GET') return route.fulfill({ status: 200, json: mockPost })
        if (method === 'PATCH') return route.fulfill({ status: 200, json: updatedPost })
        return route.fallback()
      })

      await page.goto(`/posts/${mockPost.id}`)
      await page.click('[data-testid="edit-post-button"]')
      await page.fill('[data-testid="edit-title-input"]', 'Updated Title')
      await page.fill('[data-testid="edit-content-input"]', 'Updated content')
      await page.click('[data-testid="save-edit-button"]')

      await expect(page.locator('[data-testid="post-title"]')).toHaveText('Updated Title')
      await expect(page.locator('[data-testid="post-content"]')).toHaveText('Updated content')
    })

    test('canceling edit returns to post display without changes', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPost(page, mockPost)
      await page.goto(`/posts/${mockPost.id}`)

      await page.click('[data-testid="edit-post-button"]')
      await expect(page.locator('[data-testid="edit-post-form"]')).toBeVisible()
      await page.click('[data-testid="cancel-edit-button"]')

      await expect(page.locator('[data-testid="edit-post-form"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="post-title"]')).toHaveText('Test Post')
    })

    test('deleting post navigates back to posts list', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPosts(page, [])
      await page.route(`${API}/posts/${mockPost.id}`, (route) => {
        const method = route.request().method()
        if (method === 'GET') return route.fulfill({ status: 200, json: mockPost })
        if (method === 'DELETE') return route.fulfill({ status: 200, json: { message: 'deleted' } })
        return route.fallback()
      })

      await page.goto(`/posts/${mockPost.id}`)
      await page.click('[data-testid="delete-post-button"]')

      await expect(page).toHaveURL('/posts')
    })
  })
})
