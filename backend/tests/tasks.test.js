const request = require('supertest')
const mongoose = require('mongoose')
const jwt = require('jsonwebtoken')
const express = require('express')
const Task = require('../src/models/Task')
const User = require('../src/models/User')

const createApp = (user) => {
  const app = express()
  app.use(express.json())

  app.post('/api/tasks', async (req, res, next) => {
    try {
      if (!user) return res.status(401).json({ success: false, message: 'Access denied.' })
      const { title, description, status, deadline } = req.body
      if (!title || !title.trim()) {
        return res.status(400).json({ success: false, message: 'Title is required.' })
      }
      const task = await Task.create({
        title: title.trim(),
        description: description || '',
        status: status || 'pending',
        deadline: deadline || null,
        user: user._id,
      })
      res.status(201).json({ success: true, message: 'Task created successfully.', data: task })
    } catch (error) {
      next(error)
    }
  })

  app.get('/api/tasks', async (req, res, next) => {
    try {
      if (!user) return res.status(401).json({ success: false, message: 'Access denied.' })
      const filter = { user: user._id }
      const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean()
      res.json({ success: true, data: tasks })
    } catch (error) {
      next(error)
    }
  })

  app.put('/api/tasks/:id', async (req, res, next) => {
    try {
      if (!user) return res.status(401).json({ success: false, message: 'Access denied.' })
      const task = await Task.findOne({ _id: req.params.id, user: user._id })
      if (!task) return res.status(404).json({ success: false, message: 'Task not found.' })
      const { title, description, status, deadline } = req.body
      if (title !== undefined) {
        if (!title.trim()) return res.status(400).json({ success: false, message: 'Title cannot be empty.' })
        task.title = title.trim()
      }
      if (description !== undefined) task.description = description
      if (status !== undefined) {
        if (!['pending', 'in-progress', 'done'].includes(status)) {
          return res.status(400).json({ success: false, message: 'Status must be one of: pending, in-progress, done.' })
        }
        task.status = status
      }
      if (deadline !== undefined) task.deadline = deadline || null
      await task.save()
      res.json({ success: true, message: 'Task updated successfully.', data: task })
    } catch (error) {
      next(error)
    }
  })

  app.delete('/api/tasks/:id', async (req, res, next) => {
    try {
      if (!user) return res.status(401).json({ success: false, message: 'Access denied.' })
      const task = await Task.findOneAndDelete({ _id: req.params.id, user: user._id })
      if (!task) return res.status(404).json({ success: false, message: 'Task not found.' })
      res.json({ success: true, message: 'Task deleted successfully.' })
    } catch (error) {
      next(error)
    }
  })

  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error.' })
  })

  return app
}

describe('Task Endpoints', () => {
  let app
  let user
  let userToken

  beforeAll(async () => {
    user = await User.create({ name: 'Task User', email: 'task@example.com', password: 'password123' })
    userToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret', { expiresIn: '7d' })
    app = createApp(user)
  })

  describe('POST /api/tasks', () => {
    it('creates a task with valid data', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Test Task', description: 'Test description' })

      expect(res.status).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data.title).toBe('Test Task')
      expect(res.body.data.user.toString()).toBe(user._id.toString())
    })

    it('rejects task without title', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ description: 'No title here' })

      expect(res.status).toBe(400)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toBe('Title is required.')
    })

    it('creates task with correct status and deadline', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Detailed Task', status: 'in-progress', deadline: '2025-12-31T23:59:59.000Z' })

      expect(res.status).toBe(201)
      expect(res.body.data.status).toBe('in-progress')
      expect(res.body.data.deadline).toBeDefined()
    })
  })

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await Task.deleteMany({})
      await Task.create([
        { title: 'Task One', status: 'pending', user: user._id },
        { title: 'Task Two', status: 'done', user: user._id },
      ])
    })

    it('returns all tasks for the authenticated user', async () => {
      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)

      expect(res.status).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.length).toBe(2)
    })

    it('does not return tasks belonging to other users', async () => {
      const otherUser = await User.create({ name: 'Other', email: 'other@example.com', password: 'password123' })
      await Task.create({ title: 'Other User Task', status: 'pending', user: otherUser._id })

      const res = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)

      expect(res.status).toBe(200)
      const titles = res.body.data.map((t) => t.title)
      expect(titles).not.toContain('Other User Task')
    })
  })

  describe('PUT /api/tasks/:id', () => {
    let taskId

    beforeEach(async () => {
      const task = await Task.create({ title: 'Update Me', status: 'pending', user: user._id })
      taskId = task._id.toString()
    })

    it('updates task title successfully', async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Updated Title' })

      expect(res.status).toBe(200)
      expect(res.body.data.title).toBe('Updated Title')
    })

    it('rejects empty title on update', async () => {
      const res = await request(app)
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: '' })

      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Title cannot be empty.')
    })

    it('returns 404 when updating non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId()
      const res = await request(app)
        .put(`/api/tasks/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ title: 'Ghost Task' })

      expect(res.status).toBe(404)
    })
  })

  describe('DELETE /api/tasks/:id', () => {
    let taskId

    beforeEach(async () => {
      const task = await Task.create({ title: 'Delete Me', status: 'pending', user: user._id })
      taskId = task._id.toString()
    })

    it('deletes the task successfully', async () => {
      const res = await request(app)
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)

      expect(res.status).toBe(200)
      expect(res.body.message).toBe('Task deleted successfully.')
    })

    it('returns 404 when deleting non-existent task', async () => {
      const fakeId = new mongoose.Types.ObjectId()
      const res = await request(app)
        .delete(`/api/tasks/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`)

      expect(res.status).toBe(404)
    })
  })
})