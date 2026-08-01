import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, Trash2, CheckCircle2, Circle, Calendar, AlertTriangle, 
  Tag, ListTodo, Edit3, Check, X, ArrowUp, ArrowDown, Move 
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './TodoPage.css';

const CATEGORIES = ['DSA', 'Resume', 'Interview', 'Application', 'Study', 'Other'];
const PRIORITIES = ['High', 'Medium', 'Low'];

export default function TodoPage() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Study');
  const [dueDate, setDueDate] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Editing State
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editCategory, setEditCategory] = useState('Study');
  const [editDueDate, setEditDueDate] = useState('');

  // Filters State
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All'); // All, Pending, Completed

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await api.get('/todos');
      if (res.data.success) {
        setTodos(res.data.todos);
      }
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  // Add Task
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!title.trim() || isAdding) return;

    setIsAdding(true);
    try {
      const res = await api.post('/todos', {
        title: title.trim(),
        priority,
        category,
        dueDate: dueDate ? new Date(dueDate) : null
      });

      if (res.data.success) {
        setTodos(prev => [res.data.todo, ...prev]);
        setTitle('');
        setDueDate('');
        toast.success('Task added successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add task');
    } finally {
      setIsAdding(false);
    }
  };

  // Toggle Completion
  const handleToggleTodo = async (todoId, currentStatus) => {
    try {
      // Optimistic update
      setTodos(prev => prev.map(t => 
        t._id === todoId ? { ...t, completed: !currentStatus, completedAt: !currentStatus ? new Date() : null } : t
      ));

      const res = await api.put(`/todos/${todoId}`, { completed: !currentStatus });
      if (res.data.success) {
        if (!currentStatus) {
          // Log a study session activity to contribute to the heatmap
          await api.post('/student/activity', {
            activityType: 'study_session',
            count: 1,
            details: `Completed task: ${res.data.todo.title}`
          });
        }
        toast.success(currentStatus ? 'Task marked pending' : 'Task completed! +20 XP');
      }
    } catch (err) {
      toast.error('Failed to update task');
      fetchTodos(); // Revert
    }
  };

  // Save Edit
  const handleSaveEdit = async (todoId) => {
    if (!editTitle.trim()) return;

    try {
      const res = await api.put(`/todos/${todoId}`, {
        title: editTitle.trim(),
        priority: editPriority,
        category: editCategory,
        dueDate: editDueDate ? new Date(editDueDate) : null
      });

      if (res.data.success) {
        setTodos(prev => prev.map(t => t._id === todoId ? res.data.todo : t));
        setEditingId(null);
        toast.success('Task updated!');
      }
    } catch (err) {
      toast.error('Failed to update task');
    }
  };

  const startEditing = (todo) => {
    setEditingId(todo._id);
    setEditTitle(todo.title);
    setEditPriority(todo.priority);
    setEditCategory(todo.category);
    setEditDueDate(todo.dueDate ? todo.dueDate.split('T')[0] : '');
  };

  // Delete Task
  const handleDeleteTodo = async (todoId) => {
    try {
      const res = await api.delete(`/todos/${todoId}`);
      if (res.data.success) {
        setTodos(prev => prev.filter(t => t._id !== todoId));
        toast.success('Task deleted');
      }
    } catch (err) {
      toast.error('Failed to delete task');
    }
  };

  // Handle Drag End and persistence
  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(todos);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setTodos(items);

    try {
      await api.put('/todos/reorder', { todoIds: items.map(item => item._id) });
    } catch (err) {
      toast.error('Failed to save order');
      fetchTodos();
    }
  };

  // Filtering Logic
  const filteredTodos = todos.filter(todo => {
    const matchesCategory = filterCategory === 'All' || todo.category === filterCategory;
    const matchesPriority = filterPriority === 'All' || todo.priority === filterPriority;
    const matchesStatus = 
      filterStatus === 'All' || 
      (filterStatus === 'Completed' && todo.completed) || 
      (filterStatus === 'Pending' && !todo.completed);

    return matchesCategory && matchesPriority && matchesStatus;
  });

  const completedCount = todos.filter(t => t.completed).length;
  const pendingCount = todos.length - completedCount;

  return (
    <div className="todo-page animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ListTodo size={28} style={{ color: 'var(--primary-light)' }} /> Placement Prep Tasks
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Organize your daily study goals and roadmap items.</p>
      </div>

      <div className="todo-layout">
        {/* Left Side: Form */}
        <div className="todo-form-sidebar card">
          <h3>Create Prep Task</h3>
          <form onSubmit={handleAddTodo} className="todo-form">
            <div className="form-group">
              <label>Task Title</label>
              <input 
                type="text" 
                placeholder="e.g. Solve 3 DP Problems" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label>Due Date</label>
              <input 
                type="date" 
                value={dueDate} 
                onChange={e => setDueDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              <Plus size={16} /> Add Task
            </button>
          </form>

          {/* Quick Counter */}
          <div className="todo-counter-card">
            <div className="counter-item">
              <span className="counter-val">{pendingCount}</span>
              <span className="counter-lbl">Pending</span>
            </div>
            <div className="counter-item">
              <span className="counter-val" style={{ color: 'var(--success)' }}>{completedCount}</span>
              <span className="counter-lbl">Completed</span>
            </div>
          </div>
        </div>

        {/* Right Side: Tasks Grid */}
        <div className="todo-main-content">
          {/* Filters Row */}
          <div className="card todo-filters-card">
            <div className="filter-group">
              <label>Status</label>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="All">All Tasks</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Category</label>
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                <option value="All">All Categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="filter-group">
              <label>Priority</label>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
                <option value="All">All Priorities</option>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          {/* Draggable Checklist Area */}
          {loading ? (
            <div className="todo-loading">
              <div className="spinner animate-spin" />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="card todo-empty-state">
              <ListTodo size={48} style={{ color: 'var(--text3)', opacity: 0.5, marginBottom: '0.8rem' }} />
              <p>No placement tasks found matching filters.</p>
              <span>Add a task on the left to get started!</span>
            </div>
          ) : (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="todos">
                {(provided) => (
                  <div 
                    className="todos-dnd-list" 
                    {...provided.droppableProps} 
                    ref={provided.innerRef}
                  >
                    {filteredTodos.map((todo, index) => (
                      <Draggable key={todo._id} draggableId={todo._id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            className={`todo-item-card card ${todo.completed ? 'completed' : ''} ${snapshot.isDragging ? 'dragging' : ''}`}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                          >
                            {/* Drag Handle */}
                            <div className="drag-handle" {...provided.dragHandleProps}>
                              <Move size={14} style={{ color: 'var(--text3)' }} />
                            </div>

                            {editingId === todo._id ? (
                              /* Inline Edit Form */
                              <div className="todo-inline-edit-form">
                                <input 
                                  type="text" 
                                  value={editTitle}
                                  onChange={e => setEditTitle(e.target.value)}
                                  className="edit-title-input"
                                />
                                <div className="edit-fields-row">
                                  <select value={editCategory} onChange={e => setEditCategory(e.target.value)}>
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                  </select>
                                  <select value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                                  </select>
                                  <input 
                                    type="date" 
                                    value={editDueDate}
                                    onChange={e => setEditDueDate(e.target.value)}
                                  />
                                </div>
                                <div className="edit-actions-row">
                                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleSaveEdit(todo._id)}>
                                    <Check size={12} /> Save
                                  </button>
                                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setEditingId(null)}>
                                    <X size={12} /> Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              /* Standard Task View */
                              <>
                                <div 
                                  className="todo-toggle-btn" 
                                  onClick={() => handleToggleTodo(todo._id, todo.completed)}
                                >
                                  {todo.completed ? (
                                    <CheckCircle2 size={20} className="check-success" />
                                  ) : (
                                    <Circle size={20} className="check-pending" />
                                  )}
                                </div>

                                <div className="todo-details-wrapper">
                                  <p className="todo-title-text">{todo.title}</p>
                                  <div className="todo-badges-row">
                                    <span className="badge badge-primary"><Tag size={10} /> {todo.category}</span>
                                    <span className={`badge priority-${todo.priority.toLowerCase()}`}>
                                      <AlertTriangle size={10} /> {todo.priority}
                                    </span>
                                    {todo.dueDate && (
                                      <span className="badge badge-ghost">
                                        <Calendar size={10} /> {new Date(todo.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="todo-item-actions">
                                  <button 
                                    className="todo-action-btn edit-btn" 
                                    onClick={() => startEditing(todo)}
                                    title="Edit task"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button 
                                    className="todo-action-btn delete-btn" 
                                    onClick={() => handleDeleteTodo(todo._id)}
                                    title="Delete task"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          )}
        </div>
      </div>
    </div>
  );
}
