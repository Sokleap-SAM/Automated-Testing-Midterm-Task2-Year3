import { test, expect } from '@playwright/test'
import { API, mockPost, setAuthState, mockGetPosts } from './helpers'

test.describe('Error pages and error messages', () => {
  test.describe('404 Not Found page', () => {
    test('shows 404 page for unknown routes', async ({ page }) => {
      await page.goto('/this/page/does/not/exist')
      await expect(page.locator('[data-testid="not-found-page"]')).toBeVisible()
      await expect(page.locator('[data-testid="not-found-heading"]')).toHaveText(
        '404 – Page Not Found',
      )
      await expect(page.locator('[data-testid="not-found-message"]')).toBeVisible()
    })

    test('404 page has a link that navigates back to posts', async ({ page }) => {
      await mockGetPosts(page, [])
      await page.goto('/unknown-route')
      await page.click('[data-testid="go-home-link"]')
      await expect(page).toHaveURL('/posts')
    })
  })

  test.describe('Post detail errors', () => {
    test('shows "Post not found" for a 404 API response', async ({ page }) => {
      await page.route(`${API}/posts/nonexistent`, (route) =>
        route.fulfill({ status: 404, json: { message: 'Not Found' } }),
      )
      await page.goto('/posts/nonexistent')
      await expect(page.locator('[data-testid="post-error"]')).toBeVisible()
      await expect(page.locator('[data-testid="post-error"]')).toHaveText('Post not found')
    })

    test('shows generic error when post load fails with server error', async ({ page }) => {
      await page.route(`${API}/posts/bad-id`, (route) =>
        route.fulfill({ status: 500, json: { message: 'Internal Server Error' } }),
      )
      await page.goto('/posts/bad-id')
      await expect(page.locator('[data-testid="post-error"]')).toBeVisible()
      await expect(page.locator('[data-testid="post-error"]')).toHaveText('Failed to load post')
    })

    test('does not show post detail when there is a load error', async ({ page }) => {
      await page.route(`${API}/posts/nonexistent`, (route) =>
        route.fulfill({ status: 404, json: { message: 'Not Found' } }),
      )
      await page.goto('/posts/nonexistent')
      await expect(page.locator('[data-testid="post-detail"]')).not.toBeVisible()
    })

    test('shows action error when delete request fails', async ({ page }) => {
      await setAuthState(page, 'alice')
      await page.route(`${API}/posts/${mockPost.id}`, (route) => {
        const method = route.request().method()
        if (method === 'GET') return route.fulfill({ status: 200, json: mockPost })
        if (method === 'DELETE') return route.fulfill({ status: 403, json: { message: 'Forbidden' } })
        return route.fallback()
      })

      await page.goto(`/posts/${mockPost.id}`)
      await page.click('[data-testid="delete-post-button"]')
      await expect(page.locator('[data-testid="action-error"]')).toBeVisible()
    })

    test('shows action error when edit save request fails', async ({ page }) => {
      await setAuthState(page, 'alice')
      await page.route(`${API}/posts/${mockPost.id}`, (route) => {
        const method = route.request().method()
        if (method === 'GET') return route.fulfill({ status: 200, json: mockPost })
        if (method === 'PATCH') return route.fulfill({ status: 403, json: { message: 'Forbidden' } })
        return route.fallback()
      })

      await page.goto(`/posts/${mockPost.id}`)
      await page.click('[data-testid="edit-post-button"]')
      await page.click('[data-testid="save-edit-button"]')
      await expect(page.locator('[data-testid="action-error"]')).toBeVisible()
    })
  })

  test.describe('Posts list errors', () => {
    test('shows load error when the posts API returns a server error', async ({ page }) => {
      await page.route(`${API}/posts`, (route) =>
        route.fulfill({ status: 503, json: { message: 'Service unavailable' } }),
      )
      await page.goto('/posts')
      await expect(page.locator('[data-testid="load-error"]')).toBeVisible()
      await expect(page.locator('[data-testid="load-error"]')).toHaveText('Failed to load posts')
    })

    test('shows create error when post creation request fails', async ({ page }) => {
      await setAuthState(page)
      await mockGetPosts(page, [])
      await page.route(`${API}/posts`, (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({ status: 422, json: { message: 'Validation failed' } })
        }
        return route.continue()
      })

      await page.goto('/posts')
      await page.fill('[data-testid="new-post-title"]', 'x')
      await page.click('[data-testid="create-post-button"]')
      await expect(page.locator('[data-testid="create-error"]')).toBeVisible()
    })
  })
})
