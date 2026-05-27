import { test, expect } from '@playwright/test'
import { API, setAuthState, mockGetPosts } from './helpers'

test.describe('Authentication', () => {
  test.describe('Login page', () => {
    test('renders all login form elements', async ({ page }) => {
      await page.goto('/login')
      await expect(page.locator('[data-testid="login-page"]')).toBeVisible()
      await expect(page.locator('[data-testid="username-input"]')).toBeVisible()
      await expect(page.locator('[data-testid="password-input"]')).toBeVisible()
      await expect(page.locator('[data-testid="login-button"]')).toBeVisible()
      await expect(page.locator('[data-testid="register-link"]')).toBeVisible()
    })

    test('successful login navigates to posts page', async ({ page }) => {
      await page.route(`${API}/auth/login`, (route) =>
        route.fulfill({ status: 201, json: { token: 'mock-token' } }),
      )
      await mockGetPosts(page, [])

      await page.goto('/login')
      await page.fill('[data-testid="username-input"]', 'alice')
      await page.fill('[data-testid="password-input"]', 'password123')
      await page.click('[data-testid="login-button"]')

      await expect(page).toHaveURL('/posts')
    })

    test('shows error message on invalid credentials', async ({ page }) => {
      await page.route(`${API}/auth/login`, (route) =>
        route.fulfill({ status: 401, json: { message: 'Invalid credentials' } }),
      )

      await page.goto('/login')
      await page.fill('[data-testid="username-input"]', 'alice')
      await page.fill('[data-testid="password-input"]', 'wrong')
      await page.click('[data-testid="login-button"]')

      await expect(page.locator('[data-testid="error-message"]')).toBeVisible()
      await expect(page.locator('[data-testid="error-message"]')).toHaveText('Invalid credentials')
    })

    test('stays on login page after failed login', async ({ page }) => {
      await page.route(`${API}/auth/login`, (route) =>
        route.fulfill({ status: 401, json: { message: 'Invalid credentials' } }),
      )

      await page.goto('/login')
      await page.fill('[data-testid="username-input"]', 'alice')
      await page.fill('[data-testid="password-input"]', 'wrong')
      await page.click('[data-testid="login-button"]')

      await expect(page).toHaveURL('/login')
    })

    test('register link navigates to register page', async ({ page }) => {
      await page.goto('/login')
      await page.click('[data-testid="register-link"]')
      await expect(page).toHaveURL('/register')
    })
  })

  test.describe('Register page', () => {
    test('renders all register form elements', async ({ page }) => {
      await page.goto('/register')
      await expect(page.locator('[data-testid="register-page"]')).toBeVisible()
      await expect(page.locator('[data-testid="username-input"]')).toBeVisible()
      await expect(page.locator('[data-testid="password-input"]')).toBeVisible()
      await expect(page.locator('[data-testid="register-button"]')).toBeVisible()
      await expect(page.locator('[data-testid="login-link"]')).toBeVisible()
    })

    test('successful registration navigates to login page', async ({ page }) => {
      await page.route(`${API}/auth/register`, (route) =>
        route.fulfill({ status: 201, json: { id: 'user-1', username: 'newuser' } }),
      )

      await page.goto('/register')
      await page.fill('[data-testid="username-input"]', 'newuser')
      await page.fill('[data-testid="password-input"]', 'password123')
      await page.click('[data-testid="register-button"]')

      await expect(page).toHaveURL('/login')
    })

    test('shows error on duplicate username', async ({ page }) => {
      await page.route(`${API}/auth/register`, (route) =>
        route.fulfill({ status: 409, json: { message: 'Username already taken' } }),
      )

      await page.goto('/register')
      await page.fill('[data-testid="username-input"]', 'alice')
      await page.fill('[data-testid="password-input"]', 'password123')
      await page.click('[data-testid="register-button"]')

      await expect(page.locator('[data-testid="error-message"]')).toBeVisible()
      await expect(page.locator('[data-testid="error-message"]')).toHaveText('Username already taken')
    })

    test('stays on register page after registration error', async ({ page }) => {
      await page.route(`${API}/auth/register`, (route) =>
        route.fulfill({ status: 409, json: { message: 'Username already taken' } }),
      )

      await page.goto('/register')
      await page.fill('[data-testid="username-input"]', 'alice')
      await page.fill('[data-testid="password-input"]', 'password123')
      await page.click('[data-testid="register-button"]')

      await expect(page).toHaveURL('/register')
    })

    test('login link navigates to login page', async ({ page }) => {
      await page.goto('/register')
      await page.click('[data-testid="login-link"]')
      await expect(page).toHaveURL('/login')
    })
  })

  test.describe('Navigation bar', () => {
    test('shows login and register links when not authenticated', async ({ page }) => {
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await expect(page.locator('[data-testid="nav-login-link"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-register-link"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-username"]')).not.toBeVisible()
      await expect(page.locator('[data-testid="nav-logout-button"]')).not.toBeVisible()
    })

    test('shows username and logout button when authenticated', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await expect(page.locator('[data-testid="nav-username"]')).toHaveText('alice')
      await expect(page.locator('[data-testid="nav-logout-button"]')).toBeVisible()
      await expect(page.locator('[data-testid="nav-login-link"]')).not.toBeVisible()
    })

    test('logout clears session and redirects to login', async ({ page }) => {
      await setAuthState(page, 'alice')
      await mockGetPosts(page, [])
      await page.goto('/posts')
      await page.click('[data-testid="nav-logout-button"]')
      await expect(page).toHaveURL('/login')
      await expect(page.locator('[data-testid="nav-login-link"]')).toBeVisible()
    })

    test('posts link in nav navigates to posts page', async ({ page }) => {
      await mockGetPosts(page, [])
      await page.goto('/login')
      await page.click('[data-testid="nav-posts-link"]')
      await expect(page).toHaveURL('/posts')
    })
  })
})
