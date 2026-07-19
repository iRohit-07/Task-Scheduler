import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import { useTasks } from '../context/TaskContext';
import { useAuth } from '../context/AuthContext';
import StatsCard from '../components/StatsCard';
import CalendarView from '../components/CalendarView';
import TaskModal from '../components/TaskModal';

const priorityColors = {
  low: 'var(--accent-emerald)',
  medium: 'var(--accent-orange)',
  high: 'var(--accent-red)',
  urgent: 'var(--accent-pink)',
};

const DashboardPage = () => {
  const { user } = useAuth();
  const { stats, tasks, fetchTasks, fetchStats, loading } = useTasks();
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, []);

  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
  const circumference = 2 * Math.PI * 54;
  const dashOffset = circumference - (completionPct / 100) * circumference;

  return (
    <div className="page-container">
      {/* Header */}
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Here's what's happening with your tasks today</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatsCard
          icon="📋"
          label="Total Tasks"
          value={stats.total}
          color="var(--gradient-primary)"
          bg="rgba(99,102,241,0.15)"
        />
        <StatsCard
          icon="✅"
          label="Completed"
          value={stats.completed}
          color="var(--accent-emerald)"
          bg="rgba(16,185,129,0.15)"
        />
        <StatsCard
          icon="⏳"
          label="Pending"
          value={stats.pending}
          color="var(--accent-orange)"
          bg="rgba(245,158,11,0.15)"
        />
        <StatsCard
          icon="🔴"
          label="Overdue"
          value={stats.overdue}
          color="var(--accent-red)"
          bg="rgba(239,68,68,0.15)"
        />
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* Progress Ring + Quick Action */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className="progress-ring-container">
              <h3 className="section-title">📊 Completion Rate</h3>
              <div className="ring-wrap">
                <svg width="130" height="130" viewBox="0 0 130 130">
                  <circle cx="65" cy="65" r="54" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
                  <circle
                    cx="65" cy="65" r="54" fill="none"
                    stroke="url(#ringGrad)" strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    transform="rotate(-90 65 65)"
                    style={{ transition: 'stroke-dashoffset 1s ease' }}
                  />
                  <defs>
                    <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="ring-label">
                  <div className="ring-percent">{completionPct}%</div>
                  <div className="ring-sub">Done</div>
                </div>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '1rem' }}>
              <h3 className="section-title">⚡ Quick Actions</h3>
              <button className="btn btn-primary" id="dashboard-new-task" onClick={() => setShowModal(true)} style={{ justifyContent: 'center' }}>
                ✨ New Task
              </button>
              <button className="btn btn-secondary" id="dashboard-view-all" onClick={() => navigate('/tasks')} style={{ justifyContent: 'center' }}>
                📋 All Tasks
              </button>
              <button className="btn btn-secondary" id="dashboard-calendar" onClick={() => navigate('/calendar')} style={{ justifyContent: 'center' }}>
                📅 Calendar
              </button>
            </div>
          </div>

          {/* Recent Tasks */}
          <div>
            <h3 className="section-title">🕐 Recent Tasks</h3>
            {loading ? (
              <div className="spinner-overlay"><div className="spinner" /></div>
            ) : tasks.slice(0, 5).length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem' }}>
                <div className="empty-icon">📝</div>
                <h3>No tasks yet</h3>
                <p>Create your first task to get started</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {tasks.slice(0, 5).map((task) => (
                  <div key={task._id} className="upcoming-item">
                    <div
                      className="upcoming-dot"
                      style={{ background: priorityColors[task.priority] }}
                    />
                    <span className="upcoming-title" style={{ textDecoration: task.isCompleted ? 'line-through' : 'none', color: task.isCompleted ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      {task.title}
                    </span>
                    <span className="upcoming-time">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Upcoming 7 days */}
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 className="section-title">📅 Upcoming (7 days)</h3>
            {stats.upcoming?.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem', fontSize: '0.875rem' }}>
                🎉 No upcoming tasks — enjoy the break!
              </div>
            ) : (
              <div className="upcoming-list">
                {(stats.upcoming || []).map((task) => (
                  <div key={task._id} className="upcoming-item">
                    <div className="upcoming-dot" style={{ background: priorityColors[task.priority] }} />
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div className="upcoming-title" style={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {task.title}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                        {task.category}
                      </div>
                    </div>
                    <span className="upcoming-time">
                      {formatDistanceToNow(new Date(task.dueDate), { addSuffix: true })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mini Calendar */}
          <CalendarView onDateSelect={() => {}} />
        </div>
      </div>

      {showModal && <TaskModal onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default DashboardPage;
