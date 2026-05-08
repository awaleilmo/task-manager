require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const User = require('./src/models/User')
const Task = require('./src/models/Task')

const SEED_USER = {
  name: 'test user',
  email: 'test@example.com',
  password: 'password',
}

const TASK_TITLES = [
  'Set up project repository',
  'Initialize database schema',
  'Design API endpoints',
  'Implement authentication flow',
  'Add input validation middleware',
  'Write unit tests for auth module',
  'Fix navigation bug on mobile',
  'Optimize database queries',
  'Add loading state indicators',
  'Implement dark mode toggle',
  'Create user profile page',
  'Add email notification service',
  'Refactor old authentication code',
  'Set up CI/CD pipeline',
  'Add error logging system',
  'Write API documentation',
  'Fix memory leak in dashboard',
  'Implement pagination controls',
  'Add file upload feature',
  'Create admin dashboard',
  'Fix timezone display issue',
  'Implement search functionality',
  'Add export to CSV feature',
  'Optimize frontend bundle size',
  'Set up staging environment',
  'Add integration tests',
  'Fix broken image upload',
  'Implement rate limiting',
  'Add user roles and permissions',
  'Create onboarding flow',
  'Fix form validation messages',
  'Add WebSocket support',
  'Implement task reminders',
  'Add bulk edit functionality',
  'Set up monitoring alerts',
  'Fix slow query performance',
  'Add markdown support',
  'Implement undo/redo feature',
  'Add keyboard shortcuts',
  'Create data backup system',
  'Fix session timeout handling',
  'Implement lazy loading',
  'Add two-factor authentication',
  'Create reporting module',
  'Fix concurrent edit conflicts',
  'Implement audit logging',
  'Add user activity tracking',
  'Set up Redis cache layer',
  'Implement API versioning',
  'Add password strength meter',
  'Create notification preferences',
  'Fix email template rendering',
  'Add social login support',
  'Implement drag and drop UI',
  'Add audit trail viewer',
  'Implement data export feature',
  'Fix broken pagination links',
  'Add search result highlighting',
  'Create team collaboration view',
  'Implement commenting system',
  'Add task dependencies',
  'Set up staging database',
  'Implement auto-save drafts',
  'Add attachment previews',
  'Fix duplicate submission prevention',
  'Implement smart notifications',
  'Add user preference sync',
  'Create data migration scripts',
  'Fix broken route guards',
  'Implement bulk delete action',
  'Add task templates library',
  'Set up error boundary handlers',
  'Implement real-time sync',
  'Add report scheduling',
  'Fix CSS grid layout issues',
  'Implement deep linking',
  'Add data import wizard',
  'Create deployment checklist',
  'Fix timezone conversion bug',
  'Implement feature flags',
  'Add analytics tracking',
  'Create help documentation',
  'Fix broken links in nav',
  'Implement undo action for deletes',
  'Add system health check',
  'Implement graceful shutdown',
  'Add performance profiling',
  'Create changelog generator',
  'Fix broken pagination count',
  'Implement smart search suggestions',
  'Add user feedback form',
  'Create onboarding checklist',
  'Fix memory usage spike',
  'Implement batch processing',
  'Add data validation rules',
  'Create API rate monitor',
  'Fix infinite loop in render',
  'Implement retry logic for API',
  'Add environment detection',
  'Create deployment rollback plan',
]

const DESCRIPTIONS = [
  '',
  '<p>Initial implementation completed. Ready for review.</p>',
  '<p><strong>Status:</strong> In Progress</p><p>Working on the core logic this week.</p>',
  '<p>Completed ahead of schedule. Consider next priority.</p>',
  '<p><em>Needs further investigation before proceeding.</em></p>',
  '<p>Blocked by external dependency. Awaiting approval.</p>',
  '<p>Critical fix deployed to production.</p>',
  '<p>Review comments addressed. Ready for re-review.</p>',
  '<p><ol><li>Research alternatives</li><li>Draft implementation plan</li><li>Execute and test</li></ol></p>',
  '<p>This task is <strong>high priority</strong>. Please prioritize accordingly.</p>',
  '<p>Postponed to next sprint due to resource constraints.</p>',
  '<p>Partial completion noted. Remaining work tracked in subtasks.</p>',
  '<p>Requires cross-team collaboration. Contact @team-lead for sync.</p>',
  '<p>Design mockups attached. Awaiting design review.</p>',
  '<p><strong>Notes:</strong></p><ul><li>Test on multiple browsers</li><li>Check mobile responsiveness</li><li>Verify accessibility</li></ul>',
]

const STATUSES = ['pending', 'in-progress', 'done']

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)]
const randomDate = () => {
  const now = new Date()
  const future = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  return Math.random() > 0.6
    ? new Date(now.getTime() + Math.random() * (future.getTime() - now.getTime()))
    : null
}

const connectDB = async () => {
  const uri = process.env.DB_URL
  if (!uri) {
    console.error('DB_URL not found in environment variables.')
    process.exit(1)
  }
  await mongoose.connect(uri, { authSource: 'admin' })
  console.log('[MongoDB] Connected.')
}

const seedUser = async () => {
  const existing = await User.findOne({ email: SEED_USER.email })
  if (existing) {
    console.log(`[User] "${SEED_USER.email}" already exists — reusing (ID: ${existing._id})`)
    return existing
  }

  const hashed = await bcrypt.hash(SEED_USER.password, 10)
  const user = await User.create({ ...SEED_USER, password: hashed })
  console.log(`[User] Created "${SEED_USER.email}" (ID: ${user._id})`)
  return user
}

const seedTasks = async (userId) => {
  await Task.deleteMany({ user: userId })
  console.log(`[Tasks] Cleared existing tasks for user.`)

  const count = process.env.SEED_COUNT ? parseInt(process.env.SEED_COUNT, 10) : 100
  const tasks = []

  for (let i = 0; i < count; i++) {
    tasks.push({
      title: TASK_TITLES[i % TASK_TITLES.length] + (i >= TASK_TITLES.length ? ` (#${Math.floor(i / TASK_TITLES.length) + 1})` : ''),
      description: randomItem(DESCRIPTIONS),
      status: randomItem(STATUSES),
      deadline: randomDate(),
      user: userId,
    })
  }

  await Task.insertMany(tasks)
  console.log(`[Tasks] Inserted ${count} tasks for user ${userId}.`)
}

const main = async () => {
  try {
    await connectDB()
    const user = await seedUser()
    await seedTasks(user._id)
    console.log('[Seeder] Done.')
  } catch (error) {
    console.error('[Seeder] Error:', error.message)
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('[MongoDB] Disconnected.')
  }
}

main()
