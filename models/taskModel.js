// models/taskModel.js
// Defines the shape (schema) of a Task document and the rules for its fields.
const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot be more than 500 characters'],
      default: '',
    },
    status: {
      type: String,
      required: [true, 'Status must be one of: Pending, In Progress, Completed'],
      enum: {
        values: ['Pending', 'In Progress', 'Completed'],
        message: 'Status must be one of: Pending, In Progress, Completed',
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      required: [true, 'Priority must be one of: Low, Medium, High'],
      enum: {
        values: ['Low', 'Medium', 'High'],
        message: 'Priority must be one of: Low, Medium, High',
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    // Bonus feature: task categories
    category: {
      type: String,
      trim: true,
      maxlength: [50, 'Category cannot be more than 50 characters'],
      default: 'General',
    },
  },
  {
    // Mongoose automatically adds and updates createdAt and updatedAt.
    timestamps: true,
  }
);

// Indexes improve filtering and sorting performance as tasks grow.
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
