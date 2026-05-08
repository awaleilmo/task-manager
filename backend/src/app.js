require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const swaggerUi = require('swagger-ui-express')

const authRoutes = require('./routes/auth')
const taskRoutes = require('./routes/tasks')
const errorHandler = require('./middleware/errorHandler')
const swaggerSpec = require('./swagger')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

const basicAuthMiddleware = (req, res, next) => {
  const user = process.env.SWAGGER_USER || 'admin'
  const pass = process.env.SWAGGER_PASSWORD || 'admin'

  const authHeader = req.headers.authorization
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.set('WWW-Authenticate', 'Basic realm="Swagger Documentation"')
    return res.status(401).json({ message: 'Authentication required.' })
  }

  const encoded = authHeader.split(' ')[1]
  const decoded = Buffer.from(encoded, 'base64').toString('utf-8')
  const [inputUser, inputPass] = decoded.split(':')

  if (inputUser !== user || inputPass !== pass) {
    res.set('WWW-Authenticate', 'Basic realm="Swagger Documentation"')
    return res.status(401).json({ message: 'Invalid credentials.' })
  }

  next()
}

app.use('/api/docs', basicAuthMiddleware, swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  })
})

app.use(errorHandler)

const startServer = async () => {
  try {
    await mongoose.connect(process.env.DB_URL, {
      authSource: 'admin',
    })
    console.log('[MongoDB] Connected successfully.')

    app.listen(PORT, () => {
      console.log(`[Server] Running on http://localhost:${PORT}`)
      console.log(`[Docs] Swagger UI at http://localhost:${PORT}/api/docs`)
    })
  } catch (error) {
    console.error('[MongoDB] Connection failed:', error.message)
    process.exit(1)
  }
}

startServer()