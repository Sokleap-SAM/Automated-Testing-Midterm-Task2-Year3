import { test, expect } from '@playwright/test'
import { API, mockPost, mockLike, mockOwnLike, setAuthState, mockGetPost } from './helpers'

test.describe('Likes', () => {
  test('shows 0 likes when post has no likes', async ({ page }) => {
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('0 likes')
  })

  test('shows correct likes count when post has likes', async ({ page }) => {
    const postWithLike = { ...mockPost, likes: [mockLike] }
    await mockGetPost(page, postWithLike)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('1 likes')
  })

  test('shows like button when logged-in user has not liked the post', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, likes: [mockLike] })
    await page.goto(`/posts/${mockPost.id}`)

    await expect(page.locator('[data-testid="like-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="unlike-button"]')).not.toBeVisible()
  })

  test('shows unlike button when logged-in user has already liked', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, likes: [mockOwnLike] })
    await page.goto(`/posts/${mockPost.id}`)

    await expect(page.locator('[data-testid="unlike-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="like-button"]')).not.toBeVisible()
  })

  test('hides like and unlike buttons when not logged in', async ({ page }) => {
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)

    await expect(page.locator('[data-testid="like-button"]')).not.toBeVisible()
    await expect(page.locator('[data-testid="unlike-button"]')).not.toBeVisible()
  })

  test('clicking like increments the likes count', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/likes`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 201, json: mockOwnLike })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('0 likes')
    await page.click('[data-testid="like-button"]')
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('1 likes')
  })

  test('clicking like replaces like button with unlike button', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/likes`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 201, json: mockOwnLike })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.click('[data-testid="like-button"]')
    await expect(page.locator('[data-testid="unlike-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="like-button"]')).not.toBeVisible()
  })

  test('clicking unlike decrements the likes count', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, likes: [mockOwnLike] })
    await page.route(`${API}/posts/${mockPost.id}/likes/${mockOwnLike.id}`, (route) => {
      if (route.request().method() === 'DELETE') {
        return route.fulfill({ status: 200, json: { message: 'deleted' } })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('1 likes')
    await page.click('[data-testid="unlike-button"]')
    await expect(page.locator('[data-testid="likes-count"]')).toHaveText('0 likes')
  })

  test('clicking unlike replaces unlike button with like button', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, likes: [mockOwnLike] })
    await page.route(`${API}/posts/${mockPost.id}/likes/${mockOwnLike.id}`, (route) => {
      if (route.request().method() === 'DELETE') {
        return route.fulfill({ status: 200, json: { message: 'deleted' } })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.click('[data-testid="unlike-button"]')
    await expect(page.locator('[data-testid="like-button"]')).toBeVisible()
    await expect(page.locator('[data-testid="unlike-button"]')).not.toBeVisible()
  })

  test('shows action error when like request fails', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/likes`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 409, json: { message: 'Already liked' } })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.click('[data-testid="like-button"]')
    await expect(page.locator('[data-testid="action-error"]')).toBeVisible()
    await expect(page.locator('[data-testid="action-error"]')).toHaveText('Already liked')
  })
})
