import { defineStore } from 'pinia'
import { authAPI } from '@/api/auth'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token') || null,
    loading: false,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    async register(name, email, password) {
      this.loading = true
      try {
        const response = await authAPI.register({ name, email, password })
        const { user, token } = response.data.data
        this.user = user
        this.token = token
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true }
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.message || 'Registration failed.',
        }
      } finally {
        this.loading = false
      }
    },
    async login(email, password) {
      this.loading = true
      try {
        const response = await authAPI.login({ email, password })
        const { user, token } = response.data.data
        this.user = user
        this.token = token
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        return { success: true }
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.message || 'Login failed.',
        }
      } finally {
        this.loading = false
      }
    },
    logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})