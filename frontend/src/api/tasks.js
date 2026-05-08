import api from './index'

export const taskAPI = {
  getTasks({ status = '', search = '', page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams()
    if (status) params.set('status', status)
    if (search) params.set('search', search)
    if (page > 1) params.set('page', page)
    params.set('limit', limit)
    return api.get(`/tasks?${params.toString()}`)
  },
  createTask(data) {
    return api.post('/tasks', data)
  },
  updateTask(id, data) {
    return api.put(`/tasks/${id}`, data)
  },
  deleteTask(id) {
    return api.delete(`/tasks/${id}`)
  },
}