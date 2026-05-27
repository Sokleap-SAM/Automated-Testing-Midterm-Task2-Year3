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
  <nav data-testid="nav" class="navbar">
    <div class="navbar-inner">
      <router-link data-testid="nav-posts-link" to="/posts" class="brand">
        <span class="brand-logo">📱</span>
        <span>Social</span>
      </router-link>
      <div class="nav-actions">
        <template v-if="auth.isLoggedIn">
          <span class="username">
            <span class="avatar">{{ (auth.username?.[0] ?? '?').toUpperCase() }}</span>
            <span data-testid="nav-username">{{ auth.username }}</span>
          </span>
          <button data-testid="nav-logout-button" class="secondary" @click="logout">Logout</button>
        </template>
        <template v-else>
          <router-link data-testid="nav-login-link" to="/login" class="nav-link">Login</router-link>
          <router-link data-testid="nav-register-link" to="/register" class="btn-link">Register</router-link>
        </template>
      </div>
    </div>
  </nav>
  <main>
    <router-view />
  </main>
</template>

<style scoped>
.navbar {
  background-color: #ffffff;
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  position: sticky;
  top: 0;
  z-index: 10;
}

.navbar-inner {
  max-width: 720px;
  margin: 0 auto;
  padding: var(--space-3) var(--space-4);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-4);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--color-text);
}

.brand:hover {
  color: var(--color-primary);
}

.brand-logo {
  font-size: 1.4rem;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.nav-link {
  color: var(--color-text-muted);
  font-weight: 500;
}

.nav-link:hover {
  color: var(--color-primary);
}

.btn-link {
  padding: var(--space-2) var(--space-4);
  background-color: var(--color-primary);
  color: white;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.9rem;
}

.btn-link:hover {
  background-color: var(--color-primary-hover);
  color: white;
}

.username {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text);
  font-weight: 500;
  font-size: 0.9rem;
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, var(--color-primary), #8b5cf6);
  color: white;
  border-radius: 50%;
  font-size: 0.85rem;
  font-weight: 700;
}
</style>
