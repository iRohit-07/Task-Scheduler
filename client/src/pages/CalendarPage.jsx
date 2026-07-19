import { useEffect, useState } from 'react';
import { format, isSameDay } from 'date-fns';
import { useTasks } from '../context/TaskContext';
import CalendarView from '../components/CalendarView';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';

const CalendarPage = () => {
  const { tasks, fetchTasks, fetchStats } = useTasks();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, []);

  const dayTasks = tasks.filter((t) => isSameDay(new Date(t.dueDate), selectedDate));

  const handleEdit = (task) => {
    setEditTask(task);
    setShowModal(true);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📅 Calendar</h1>
        <button className="btn btn-primary" id="cal-new-task" onClick={() => setShowModal(true)}>
          ✨ New Task
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.5rem' }}>
        <div>
          {/* Full Calendar */}
          <CalendarView onDateSelect={setSelectedDate} />
        </div>

        {/* Day panel */}
        <div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              📌 {format(selectedDate, 'EEEE, MMMM d')}
            </h3>

            {dayTasks.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem', fontSize: '0.875rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🎉</div>
                No tasks on this day
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {dayTasks.map((task) => (
                  <TaskCard key={task._id} task={task} onEdit={handleEdit} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <TaskModal
          task={editTask}
          onClose={() => { setShowModal(false); setEditTask(null); }}
        />
      )}
    </div>
  );
};

export default CalendarPage;
