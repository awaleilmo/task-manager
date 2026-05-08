const Task = require('../models/Task')

const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20

const getTasks = async (req, res, next) => {
  try {
    const { status, search, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT } = req.query

    const filter = { user: req.user._id }
    if (status && ['pending', 'in-progress', 'done'].includes(status)) {
      filter.status = status
    }

    let query = Task.find(filter)
    const pageNum = Math.max(1, parseInt(page, 10))
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)))
    const skip = (pageNum - 1) * limitNum

    if (search && search.trim()) {
      filter.$text = { $search: search.trim() }
      query = Task.find(filter, { score: { $meta: 'textScore' } })
        .sort({ score: { $meta: 'textScore' } })
    } else {
      query = Task.find(filter).sort({ createdAt: -1 })
    }

    const [tasks, total] = await Promise.all([
      query.skip(skip).limit(limitNum).lean(),
      Task.countDocuments(filter),
    ])

    res.json({
      success: true,
      data: tasks,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    })
  } catch (error) {
    next(error)
  }
}

const createTask = async (req, res, next) => {
  try {
    const { title, description, status, deadline } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title is required.',
      })
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || '',
      status: status || 'pending',
      deadline: deadline || null,
      user: req.user._id,
    })

    res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: task,
    })
  } catch (error) {
    next(error)
  }
}

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params
    const { title, description, status, deadline } = req.body

    const task = await Task.findOne({ _id: id, user: req.user._id })
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      })
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Title cannot be empty.',
        })
      }
      task.title = title.trim()
    }
    if (description !== undefined) task.description = description
    if (status !== undefined) {
      if (!['pending', 'in-progress', 'done'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be one of: pending, in-progress, done.',
        })
      }
      task.status = status
    }
    if (deadline !== undefined) task.deadline = deadline || null

    await task.save()

    res.json({
      success: true,
      message: 'Task updated successfully.',
      data: task,
    })
  } catch (error) {
    next(error)
  }
}

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params

    const task = await Task.findOneAndDelete({ _id: id, user: req.user._id })
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      })
    }

    res.json({
      success: true,
      message: 'Task deleted successfully.',
    })
  } catch (error) {
    next(error)
  }
}

module.exports = { getTasks, createTask, updateTask, deleteTask }