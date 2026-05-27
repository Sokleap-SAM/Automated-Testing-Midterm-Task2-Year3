import { test, expect } from '@playwright/test'
import { mockGetPosts } from './helpers'

test('root path redirects to /posts', async ({ page }) => {
  await mockGetPosts(page, [])
  await page.goto('/')
  await expect(page).toHaveURL('/posts')
  await expect(page.locator('[data-testid="posts-page"]')).toBeVisible()
})
