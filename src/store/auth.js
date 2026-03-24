import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  const username = ref('')
  const isLoggedIn = ref(false)

  const isAdmin = computed(() => username.value === 'admin')

  function login(user) {
    username.value = user
    isLoggedIn.value = true
  }

  function logout() {
    username.value = ''
    isLoggedIn.value = false
  }

  return { username, isLoggedIn, isAdmin, login, logout }
})
