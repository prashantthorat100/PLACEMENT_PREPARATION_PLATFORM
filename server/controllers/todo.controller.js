const Todo = require('../models/Todo');

// @route GET /api/todos
exports.getTodos = async (req, res) => {
  try {
    const todos = await Todo.find({ userId: req.user._id }).sort({ order: 1, createdAt: -1 });
    res.json({ success: true, todos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route POST /api/todos
exports.createTodo = async (req, res) => {
  try {
    const { title, priority, category, dueDate } = req.body;
    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const count = await Todo.countDocuments({ userId: req.user._id });

    const todo = await Todo.create({
      userId: req.user._id,
      title: title.trim(),
      priority,
      category,
      dueDate,
      order: count
    });

    res.status(201).json({ success: true, todo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/todos/:id
exports.updateTodo = async (req, res) => {
  try {
    const { title, completed, priority, category, dueDate } = req.body;
    const todo = await Todo.findOne({ _id: req.params.id, userId: req.user._id });
    if (!todo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }

    if (title !== undefined) todo.title = title.trim();
    if (priority !== undefined) todo.priority = priority;
    if (category !== undefined) todo.category = category;
    if (dueDate !== undefined) todo.dueDate = dueDate;

    if (completed !== undefined && completed !== todo.completed) {
      todo.completed = completed;
      todo.completedAt = completed ? new Date() : null;
    }

    await todo.save();
    res.json({ success: true, todo });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route DELETE /api/todos/:id
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!todo) {
      return res.status(404).json({ success: false, message: 'Todo not found' });
    }
    res.json({ success: true, message: 'Todo deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route PUT /api/todos/reorder
exports.reorderTodos = async (req, res) => {
  try {
    const { todoIds } = req.body;
    if (!Array.isArray(todoIds)) {
      return res.status(400).json({ success: false, message: 'Array of todoIds is required' });
    }

    // Update order for each todo
    const bulkOps = todoIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id, userId: req.user._id },
        update: { $set: { order: index } }
      }
    }));

    await Todo.bulkWrite(bulkOps);
    res.json({ success: true, message: 'Reordered successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
