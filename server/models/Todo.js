const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
  category: { type: String, enum: ['DSA', 'Resume', 'Interview', 'Application', 'Study', 'Other'], default: 'Study' },
  dueDate: { type: Date },
  completedAt: { type: Date },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Todo', todoSchema);
