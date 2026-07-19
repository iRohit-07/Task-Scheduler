import { format, formatDistanceToNow, isPast, isWithinInterval, addMinutes } from 'date-fns';
import { useTasks } from '../context/TaskContext';
import { useState, useEffect } from 'react';

const priorityColors = {
  low: 'var(--accent-emerald)',
  medium: 'var(--accent-orange)',
  high: 'var(--accent-red)',
  urgent: 'var(--accent-pink)',
};

const TaskCard = ({ task, onEdit }) => {
  const { toggleTask, deleteTask } = useTasks();
  const [countdown, setCountdown] = useState('');

  const dueDate = new Date(task.dueDate);
  const overdue = isPast(dueDate) && !task.isCompleted;
  const dueSoon = !overdue && isWithinInterval(dueDate, {
    start: new Date(),
    end: addMinutes(new Date(), 60),
  }) && !task.isCompleted;

  // Compute countdown progress
  const getProgress = () => {
    if (task.isCompleted) return 100;
    const now = Date.now();
    const created = new Date(task.createdAt).getTime();
    const due = dueDate.getTime();
    const total = due - created;
    const elapsed = now - created;
    if (total <= 0) return overdue ? 0 : 100;
    return Math.max(0, Math.min(100, (elapsed / total) * 100));
  };

  useEffect(() => {
    const update = () => {
      if (task.isCompleted) return;
      if (overdue) {
        setCountdown('Overdue ' + formatDistanceToNow(dueDate, { addSuffix: true }));
      } else {
        setCountdown('Due ' + formatDistanceToNow(dueDate, { addSuffix: true }));
      }
    };
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, [task, overdue]);

  const progress = getProgress();
  const fillClass = progress > 85 ? 'danger' : progress > 60 ? 'warning' : '';

  return (
    <div
      className={`task-card ${task.isCompleted ? 'completed' : ''} ${overdue ? 'overdue' : ''}`}
      style={{ '--priority-color': priorityColors[task.priority] }}
    >
      <div className="task-card-header">
        <button
          className={`task-checkbox ${task.isCompleted ? 'checked' : ''}`}
          onClick={() => toggleTask(task._id)}
          title={task.isCompleted ? 'Mark incomplete' : 'Mark complete'}
          id={`toggle-${task._id}`}
        >
          {task.isCompleted && '✓'}
        </button>
        <span className="task-title">{task.title}</span>
        <div className="task-actions">
          <button className="task-action-btn" onClick={() => onEdit(task)} title="Edit task" id={`edit-${task._id}`}>✏️</button>
          <button className="task-action-btn delete" onClick={() => deleteTask(task._id)} title="Delete task" id={`delete-${task._id}`}>🗑️</button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        <span className={`task-badge badge-${task.priority}`}>{task.priority}</span>
        <span className={`task-badge badge-${task.category}`}>{task.category}</span>
        <span className={`task-due ${overdue ? 'overdue' : dueSoon ? 'soon' : ''}`}>
          {overdue ? '🔴' : dueSoon ? '🟡' : '🕐'}
          &nbsp;{format(dueDate, 'MMM d, h:mm a')}
        </span>
      </div>

      {!task.isCompleted && (
        <div className="task-countdown">
          <span style={{ fontSize: '0.72rem', color: overdue ? 'var(--accent-red)' : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {countdown}
          </span>
          <div className="countdown-bar">
            <div
              className={`countdown-fill ${fillClass}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {task.isCompleted && task.completedAt && (
        <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.72rem', color: 'var(--accent-emerald)' }}>
          ✓ Completed {formatDistanceToNow(new Date(task.completedAt), { addSuffix: true })}
        </div>
      )}
    </div>
  );
};

export default TaskCard;
