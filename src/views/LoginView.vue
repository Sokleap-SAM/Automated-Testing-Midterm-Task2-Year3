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
  <div data-testid="login-page">
    <h1>Login</h1>
    <form @submit.prevent="handleSubmit">
      <div>
        <label for="username">Username</label>
        <input
          id="username"
          v-model="username"
          data-testid="username-input"
          placeholder="Username"
          autocomplete="username"
        />
      </div>
      <div>
        <label for="password">Password</label>
        <input
          id="password"
          v-model="password"
          type="password"
          data-testid="password-input"
          placeholder="Password"
          autocomplete="current-password"
        />
      </div>
      <p v-if="error" data-testid="error-message" role="alert">{{ error }}</p>
      <button data-testid="login-button" type="submit" :disabled="loading">
        {{ loading ? 'Logging in…' : 'Login' }}
      </button>
    </form>
    <p>Don't have an account? <router-link data-testid="register-link" to="/register">Register</router-link></p>
  </div>
</template>
