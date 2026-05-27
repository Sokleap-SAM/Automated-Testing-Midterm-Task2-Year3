import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api } from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const username = ref<string | null>(localStorage.getItem('username'))

  const isLoggedIn = computed(() => !!token.value)

  async function login(u: string, password: string) {
    const res = await api.login(u, password)
    token.value = res.token
    username.value = u
    localStorage.setItem('token', res.token)
    localStorage.setItem('username', u)
  }

  async function register(u: string, password: string) {
    return api.register(u, password)
  }

  function logout() {
    token.value = null
    username.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('username')
  }

  return { token, username, isLoggedIn, login, register, logout }
})
