import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('biblioteca_token') || '')
  const user = ref(JSON.parse(localStorage.getItem('biblioteca_user') || 'null'))
  const isAuthenticated = computed(() => Boolean(token.value))

  function login(payload) {
    token.value = payload.token
    user.value = payload.user
    localStorage.setItem('biblioteca_token', payload.token)
    localStorage.setItem('biblioteca_user', JSON.stringify(payload.user))
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('biblioteca_token')
    localStorage.removeItem('biblioteca_user')
  }

  return { token, user, isAuthenticated, login, logout }
})
