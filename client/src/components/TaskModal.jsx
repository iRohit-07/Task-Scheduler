import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useTasks } from '../context/TaskContext';

const defaultForm = {
  title: '',
  description: '',
  dueDate: '',
  dueTime: '12:00',
  priority: 'medium',
  category: 'personal',
};

const TaskModal = ({ task, onClose }) => {
  const { createTask, updateTask } = useTasks();
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const isEditing = !!task;

  useEffect(() => {
    if (task) {
      const d = new Date(task.dueDate);
      setForm({
        title: task.title || '',
        description: task.description || '',
        dueDate: format(d, 'yyyy-MM-dd'),
        dueTime: format(d, 'HH:mm'),
        priority: task.priority || 'medium',
        category: task.category || 'personal',
      });
    } else {
      const now = new Date();
      now.setHours(now.getHours() + 1, 0, 0, 0);
      setForm({ ...defaultForm, dueDate: format(now, 'yyyy-MM-dd'), dueTime: format(now, 'HH:mm') });
    }
  }, [task]);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.dueDate) e.dueDate = 'Due date is required';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const dueDate = new Date(`${form.dueDate}T${form.dueTime}`).toISOString();
      const payload = { title: form.title.trim(), description: form.description.trim(), dueDate, priority: form.priority, category: form.category };

      if (isEditing) {
        await updateTask(task._id, payload);
      } else {
        await createTask(payload);
      }
      onClose();
    } catch (err) {
      setErrors({ submit: err.response?.data?.message || 'Failed to save task' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <h2 className="modal-title" id="modal-title">
            {isEditing ? '✏️ Edit Task' : '✨ New Task'}
          </h2>
          <button className="modal-close" onClick={onClose} id="modal-close" aria-label="Close">✕</button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="task-title">Title *</label>
            <input
              id="task-title"
              name="title"
              className="form-input"
              placeholder="What needs to be done?"
              value={form.title}
              onChange={handleChange}
              autoFocus
              maxLength={100}
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="task-desc">Description</label>
            <textarea
              id="task-desc"
              name="description"
              className="form-textarea"
              placeholder="Add details (optional)..."
              value={form.description}
              onChange={handleChange}
              maxLength={500}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="task-date">Due Date *</label>
              <input
                id="task-date"
                name="dueDate"
                type="date"
                className="form-input"
                value={form.dueDate}
                onChange={handleChange}
                style={{ colorScheme: 'dark' }}
              />
              {errors.dueDate && <span className="form-error">{errors.dueDate}</span>}
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="task-time">Due Time</label>
              <input
                id="task-time"
                name="dueTime"
                type="time"
                className="form-input"
                value={form.dueTime}
                onChange={handleChange}
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="task-priority">Priority</label>
              <select id="task-priority" name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
                <option value="urgent">🚨 Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="task-category">Category</label>
              <select id="task-category" name="category" className="form-select" value={form.category} onChange={handleChange}>
                <option value="work">💼 Work</option>
                <option value="personal">🏠 Personal</option>
                <option value="health">🏃 Health</option>
                <option value="study">📚 Study</option>
                <option value="other">📌 Other</option>
              </select>
            </div>
          </div>

          {errors.submit && (
            <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: 'var(--accent-red)', fontSize: '0.85rem' }}>
              {errors.submit}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} id="cancel-task">Cancel</button>
            <button type="submit" className="btn btn-primary" id="save-task" disabled={saving}>
              {saving ? '⏳ Saving...' : isEditing ? '💾 Update Task' : '✨ Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
