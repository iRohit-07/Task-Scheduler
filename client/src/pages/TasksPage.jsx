import { useEffect, useState, useCallback } from 'react';
import { useTasks } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const TasksPage = () => {
  const { tasks, fetchTasks, fetchStats, loading } = useTasks();
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    status: 'all',
    priority: 'all',
    category: 'all',
    sort: 'dueDate',
  });

  const loadTasks = useCallback(() => {
    fetchTasks(filters);
  }, [filters]);

  useEffect(() => {
    loadTasks();
    fetchStats();
  }, [filters]);

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditTask(null);
  };

  const handleFilterChange = (key, value) => {
    setFilters((p) => ({ ...p, [key]: value }));
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1>All Tasks</h1>
        <button className="btn btn-primary" id="new-task-btn" onClick={() => setShowModal(true)}>
          ✨ New Task
        </button>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            id="task-search"
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        <select
          id="filter-status"
          className="filter-select"
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>

        <select
          id="filter-priority"
          className="filter-select"
          value={filters.priority}
          onChange={(e) => handleFilterChange('priority', e.target.value)}
        >
          <option value="all">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>

        <select
          id="filter-category"
          className="filter-select"
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="work">Work</option>
          <option value="personal">Personal</option>
          <option value="health">Health</option>
          <option value="study">Study</option>
          <option value="other">Other</option>
        </select>

        <select
          id="filter-sort"
          className="filter-select"
          value={filters.sort}
          onChange={(e) => handleFilterChange('sort', e.target.value)}
        >
          <option value="dueDate">Sort: Due Date</option>
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="priority">Sort: Priority</option>
        </select>
      </div>

      {/* Count */}
      <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        {loading ? 'Loading...' : `${tasks.length} task${tasks.length !== 1 ? 's' : ''} found`}
      </div>

      {/* Tasks Grid */}
      {loading ? (
        <div className="spinner-overlay"><div className="spinner" /></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🗒️</div>
          <h3>No tasks found</h3>
          <p>Try adjusting your filters or create a new task.</p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setShowModal(true)} id="empty-new-task">
            ✨ Create Task
          </button>
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} onEdit={handleEdit} />
          ))}
        </div>
      )}

      {showModal && <TaskModal task={editTask} onClose={handleModalClose} />}
    </div>
  );
};

export default TasksPage;
