const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  reorderTodos
} = require('../controllers/todo.controller');

router.use(protect);
router.use(authorize('student'));

router.get('/', getTodos);
router.post('/', createTodo);
router.put('/reorder', reorderTodos);
router.put('/:id', updateTodo);
router.delete('/:id', deleteTodo);

module.exports = router;
