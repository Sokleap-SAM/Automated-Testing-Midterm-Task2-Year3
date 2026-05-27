import { test, expect } from '@playwright/test'
import { API, mockPost, mockComment, mockOwnComment, setAuthState, mockGetPost } from './helpers'

test.describe('Comments', () => {
  test('shows zero comment count when post has no comments', async ({ page }) => {
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="comments-section"] h3')).toHaveText('Comments (0)')
  })

  test('shows correct comment count when post has comments', async ({ page }) => {
    await mockGetPost(page, { ...mockPost, comments: [mockComment] })
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="comments-section"] h3')).toHaveText('Comments (1)')
  })

  test('shows "No comments yet" message when there are no comments', async ({ page }) => {
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="no-comments"]')).toBeVisible()
    await expect(page.locator('[data-testid="no-comments"]')).toHaveText('No comments yet.')
  })

  test('displays comment author and content', async ({ page }) => {
    await mockGetPost(page, { ...mockPost, comments: [mockComment] })
    await page.goto(`/posts/${mockPost.id}`)

    const item = page.locator('[data-testid="comment-item"]')
    await expect(item.locator('[data-testid="comment-author"]')).toHaveText('bob: ')
    await expect(item.locator('[data-testid="comment-content"]')).toHaveText('Great post!')
  })

  test('shows add comment form when logged in', async ({ page }) => {
    await setAuthState(page)
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="add-comment-form"]')).toBeVisible()
    await expect(page.locator('[data-testid="comment-input"]')).toBeVisible()
    await expect(page.locator('[data-testid="submit-comment-button"]')).toBeVisible()
  })

  test('hides add comment form when not logged in', async ({ page }) => {
    await mockGetPost(page, mockPost)
    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="add-comment-form"]')).not.toBeVisible()
  })

  test('submitting a comment adds it to the list', async ({ page }) => {
    await setAuthState(page)
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/comments`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 201, json: mockOwnComment })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.fill('[data-testid="comment-input"]', 'My own comment')
    await page.click('[data-testid="submit-comment-button"]')

    await expect(page.locator('[data-testid="comment-item"]')).toHaveCount(1)
    await expect(page.locator('[data-testid="comment-content"]')).toHaveText('My own comment')
  })

  test('clears comment input after successful submission', async ({ page }) => {
    await setAuthState(page)
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/comments`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 201, json: mockOwnComment })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.fill('[data-testid="comment-input"]', 'My own comment')
    await page.click('[data-testid="submit-comment-button"]')

    await expect(page.locator('[data-testid="comment-input"]')).toHaveValue('')
  })

  test('empty comment does not trigger API call', async ({ page }) => {
    await setAuthState(page)
    await mockGetPost(page, mockPost)

    let apiCalled = false
    await page.route(`${API}/posts/${mockPost.id}/comments`, (route) => {
      if (route.request().method() === 'POST') {
        apiCalled = true
        return route.fulfill({ status: 201, json: mockOwnComment })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.click('[data-testid="submit-comment-button"]')
    await page.waitForTimeout(300)

    expect(apiCalled).toBe(false)
    await expect(page.locator('[data-testid="no-comments"]')).toBeVisible()
  })

  test('shows edit and delete buttons for own comments', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockOwnComment] })
    await page.goto(`/posts/${mockPost.id}`)

    const item = page.locator('[data-testid="comment-item"]')
    await expect(item.locator('[data-testid="edit-comment-button"]')).toBeVisible()
    await expect(item.locator('[data-testid="delete-comment-button"]')).toBeVisible()
  })

  test("hides edit and delete buttons for other users' comments", async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockComment] })
    await page.goto(`/posts/${mockPost.id}`)

    const item = page.locator('[data-testid="comment-item"]')
    await expect(item.locator('[data-testid="edit-comment-button"]')).not.toBeVisible()
    await expect(item.locator('[data-testid="delete-comment-button"]')).not.toBeVisible()
  })

  test('clicking edit comment shows edit form with current content', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockOwnComment] })
    await page.goto(`/posts/${mockPost.id}`)

    await page.click('[data-testid="edit-comment-button"]')
    await expect(page.locator('[data-testid="edit-comment-form"]')).toBeVisible()
    await expect(page.locator('[data-testid="edit-comment-input"]')).toHaveValue('My own comment')
  })

  test('saving edited comment updates the displayed content', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockOwnComment] })

    const updatedComment = { ...mockOwnComment, content: 'Updated comment' }
    await page.route(`${API}/posts/${mockPost.id}/comments/${mockOwnComment.id}`, (route) => {
      if (route.request().method() === 'PATCH') {
        return route.fulfill({ status: 200, json: updatedComment })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.click('[data-testid="edit-comment-button"]')
    await page.fill('[data-testid="edit-comment-input"]', 'Updated comment')
    await page.click('[data-testid="save-comment-button"]')

    await expect(page.locator('[data-testid="comment-content"]')).toHaveText('Updated comment')
    await expect(page.locator('[data-testid="edit-comment-form"]')).not.toBeVisible()
  })

  test('canceling comment edit hides the form and shows original content', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockOwnComment] })
    await page.goto(`/posts/${mockPost.id}`)

    await page.click('[data-testid="edit-comment-button"]')
    await page.fill('[data-testid="edit-comment-input"]', 'Something different')
    await page.click('[data-testid="cancel-comment-button"]')

    await expect(page.locator('[data-testid="edit-comment-form"]')).not.toBeVisible()
    await expect(page.locator('[data-testid="comment-content"]')).toHaveText('My own comment')
  })

  test('deleting a comment removes it from the list', async ({ page }) => {
    await setAuthState(page, 'alice')
    await mockGetPost(page, { ...mockPost, comments: [mockOwnComment] })
    await page.route(`${API}/posts/${mockPost.id}/comments/${mockOwnComment.id}`, (route) => {
      if (route.request().method() === 'DELETE') {
        return route.fulfill({ status: 200, json: { message: 'deleted' } })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await expect(page.locator('[data-testid="comment-item"]')).toHaveCount(1)
    await page.click('[data-testid="delete-comment-button"]')
    await expect(page.locator('[data-testid="comment-item"]')).toHaveCount(0)
    await expect(page.locator('[data-testid="no-comments"]')).toBeVisible()
  })

  test('shows action error when comment submission fails', async ({ page }) => {
    await setAuthState(page)
    await mockGetPost(page, mockPost)
    await page.route(`${API}/posts/${mockPost.id}/comments`, (route) => {
      if (route.request().method() === 'POST') {
        return route.fulfill({ status: 400, json: { message: 'Comment cannot be empty' } })
      }
      return route.continue()
    })

    await page.goto(`/posts/${mockPost.id}`)
    await page.fill('[data-testid="comment-input"]', 'a comment')
    await page.click('[data-testid="submit-comment-button"]')

    await expect(page.locator('[data-testid="action-error"]')).toBeVisible()
  })
})
