const request = require('supertest')
const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('../src/models/User')

const createApp = () => {
  const app = express()
  app.use(express.json())

  app.post('/api/auth/register', async (req, res, next) => {
    try {
      const { name, email, password } = req.body

      const existingUser = await User.findOne({ email: email.toLowerCase() })
      if (existingUser) {
        return res.status(409).json({ success: false, message: 'Email is already registered.' })
      }

      const salt = await bcrypt.genSalt(10)
      const hashedPassword = await bcrypt.hash(password, salt)

      const user = await User.create({ name, email: email.toLowerCase(), password: hashedPassword })
      const jwt = require('jsonwebtoken')
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret', { expiresIn: '7d' })

      res.status(201).json({
        success: true,
        message: 'Registration successful.',
        data: { user: { id: user._id, name: user.name, email: user.email }, token },
      })
    } catch (error) {
      next(error)
    }
  })

  app.post('/api/auth/login', async (req, res, next) => {
    try {
      const { email, password } = req.body

      const user = await User.findOne({ email: email.toLowerCase() })
      if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' })
      }

      const isMatch = await bcrypt.compare(password, user.password)
      if (!isMatch) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' })
      }

      const jwt = require('jsonwebtoken')
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'test-secret', { expiresIn: '7d' })

      res.json({
        success: true,
        message: 'Login successful.',
        data: { user: { id: user._id, name: user.name, email: user.email }, token },
      })
    } catch (error) {
      next(error)
    }
  })

  const errorHandler = (err, req, res, next) => {
    res.status(err.status || 500).json({ success: false, message: err.message || 'Internal server error.' })
  }
  app.use(errorHandler)

  return app
}

describe('Auth Endpoints', () => {
  let app

  beforeAll(() => {
    app = createApp()
  })

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns token', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test User', email: 'test@example.com', password: 'password123' })

      expect(res.status).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data.token).toBeDefined()
      expect(res.body.data.user.email).toBe('test@example.com')
    })

    it('rejects duplicate email registration', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'User One', email: 'dup@example.com', password: 'password123' })

      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'User Two', email: 'dup@example.com', password: 'password456' })

      expect(res.status).toBe(409)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toBe('Email is already registered.')
    })

    it('stores password as hashed, not plaintext', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Hash Test', email: 'hashtest@example.com', password: 'plainpassword' })

      const user = await User.findOne({ email: 'hashtest@example.com' })
      expect(user.password).not.toBe('plainpassword')
      const isMatch = await bcrypt.compare('plainpassword', user.password)
      expect(isMatch).toBe(true)
    })
  })

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(app)
        .post('/api/auth/register')
        .send({ name: 'Login User', email: 'login@example.com', password: 'correctpassword' })
    })

    it('logs in with valid credentials and returns token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'correctpassword' })

      expect(res.status).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.token).toBeDefined()
    })

    it('rejects wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'login@example.com', password: 'wrongpassword' })

      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
      expect(res.body.message).toBe('Invalid email or password.')
    })

    it('rejects non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'notexist@example.com', password: 'anypassword' })

      expect(res.status).toBe(401)
      expect(res.body.success).toBe(false)
    })
  })
})