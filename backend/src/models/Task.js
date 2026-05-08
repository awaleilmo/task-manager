const mongoose = require('mongoose')

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 1,
      maxlength: 255,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 5000,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in-progress', 'done'],
        message: 'Status must be one of: pending, in-progress, done',
      },
      default: 'pending',
    },
    deadline: {
      type: Date,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

taskSchema.index({ user: 1, status: 1 })
taskSchema.index({ title: 'text', description: 'text' })

module.exports = mongoose.model('Task', taskSchema)