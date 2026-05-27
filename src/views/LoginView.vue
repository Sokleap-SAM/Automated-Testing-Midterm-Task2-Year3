<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ApiError } from '@/services/api'

const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(username.value, password.value)
    await router.push('/posts')
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div data-testid="login-page" class="auth-container">
    <div class="auth-card">
      <div class="auth-header">
        <h1>Welcome back</h1>
        <p class="subtitle">Sign in to continue to your account</p>
      </div>

      <form @submit.prevent="handleSubmit" class="auth-form">
        <div class="field">
          <label for="username">Username</label>
          <input
            id="username"
            v-model="username"
            data-testid="username-input"
            placeholder="Enter your username"
            autocomplete="username"
          />
        </div>
        <div class="field">
          <label for="password">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            data-testid="password-input"
            placeholder="Enter your password"
            autocomplete="current-password"
          />
        </div>
        <p v-if="error" data-testid="error-message" role="alert">{{ error }}</p>
        <button data-testid="login-button" type="submit" :disabled="loading" class="submit-btn">
          {{ loading ? 'Logging in…' : 'Login' }}
        </button>
      </form>

      <p class="auth-footer">
        Don't have an account?
        <router-link data-testid="register-link" to="/register">Sign up</router-link>
      </p>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: var(--space-8);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  box-shadow: var(--shadow);
}

.auth-header {
  text-align: center;
  margin-bottom: var(--space-6);
}

.auth-header h1 {
  margin-bottom: var(--space-1);
}

.subtitle {
  color: var(--color-text-muted);
  font-size: 0.95rem;
  margin: 0;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.submit-btn {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  font-size: 0.95rem;
  margin-top: var(--space-2);
}

.auth-footer {
  margin-top: var(--space-6);
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}
</style>
