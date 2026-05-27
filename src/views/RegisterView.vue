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
    await auth.register(username.value, password.value)
    await router.push('/login')
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div data-testid="register-page">
    <h1>Register</h1>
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
          autocomplete="new-password"
        />
      </div>
      <p v-if="error" data-testid="error-message" role="alert">{{ error }}</p>
      <button data-testid="register-button" type="submit" :disabled="loading">
        {{ loading ? 'Registering…' : 'Register' }}
      </button>
    </form>
    <p>Already have an account? <router-link data-testid="login-link" to="/login">Login</router-link></p>
  </div>
</template>
