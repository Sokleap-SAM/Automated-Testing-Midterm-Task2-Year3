<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const auth = useAuthStore()

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <nav data-testid="nav">
    <router-link data-testid="nav-posts-link" to="/posts">Posts</router-link>
    <span v-if="auth.isLoggedIn">
      <span data-testid="nav-username">{{ auth.username }}</span>
      <button data-testid="nav-logout-button" @click="logout">Logout</button>
    </span>
    <span v-else>
      <router-link data-testid="nav-login-link" to="/login">Login</router-link>
      <router-link data-testid="nav-register-link" to="/register">Register</router-link>
    </span>
  </nav>
  <main>
    <router-view />
  </main>
</template>
