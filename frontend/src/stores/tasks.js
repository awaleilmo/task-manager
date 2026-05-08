import { defineStore } from 'pinia'
import { taskAPI } from '@/api/tasks'

export const useTaskStore = defineStore('tasks', {
  state: () => ({
    tasks: [],
    loading: false,
    loadingMore: false,
    error: null,
    totalPages: 1,
    currentPage: 1,
  }),
  getters: {
    hasMore: (state) => state.currentPage < state.totalPages,
  },
  actions: {
    async fetchTasks({ status = '', search = '', page = 1, append = false } = {}) {
      if (append) {
        this.loadingMore = true
      } else {
        this.loading = true
      }
      this.error = null

      try {
        const response = await taskAPI.getTasks({ status, search, page })
        const { data, pagination } = response.data

        if (append) {
          const existingIds = new Set(this.tasks.map((t) => t._id))
          const newTasks = data.filter((t) => !existingIds.has(t._id))
          this.tasks.push(...newTasks)
        } else {
          this.tasks = data
        }

        this.totalPages = pagination?.totalPages ?? 1
        this.currentPage = pagination?.page ?? 1
        return { success: true }
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to fetch tasks.'
        return { success: false }
      } finally {
        this.loading = false
        this.loadingMore = false
      }
    },
    async createTask(data) {
      try {
        const response = await taskAPI.createTask(data)
        this.tasks.unshift(response.data.data)
        return { success: true }
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.message || 'Failed to create task.',
        }
      }
    },
    async updateTask(id, data) {
      try {
        const response = await taskAPI.updateTask(id, data)
        const index = this.tasks.findIndex((t) => t._id === id)
        if (index !== -1) this.tasks[index] = response.data.data
        return { success: true }
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.message || 'Failed to update task.',
        }
      }
    },
    async deleteTask(id) {
      try {
        await taskAPI.deleteTask(id)
        this.tasks = this.tasks.filter((t) => t._id !== id)
        return { success: true }
      } catch (error) {
        return {
          success: false,
          message: error.response?.data?.message || 'Failed to delete task.',
        }
      }
    },
    clearTasks() {
      this.tasks = []
      this.currentPage = 1
      this.totalPages = 1
    },
  },
})