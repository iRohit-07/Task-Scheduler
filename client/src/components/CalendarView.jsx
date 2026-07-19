import { useState } from 'react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths,
} from 'date-fns';
import { useTasks } from '../context/TaskContext';

const CalendarView = ({ onDateSelect }) => {
  const { tasks } = useTasks();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const getTasksForDay = (day) =>
    tasks.filter((t) => isSameDay(new Date(t.dueDate), day));

  const handleDayClick = (day) => {
    setSelectedDate(day);
    onDateSelect && onDateSelect(day);
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="calendar-wrap">
      <div className="calendar-header">
        <span className="calendar-title">{format(currentMonth, 'MMMM yyyy')}</span>
        <div className="calendar-nav">
          <button className="calendar-nav-btn" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} id="cal-prev">‹</button>
          <button className="calendar-nav-btn" onClick={() => setCurrentMonth(new Date())} id="cal-today">Today</button>
          <button className="calendar-nav-btn" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} id="cal-next">›</button>
        </div>
      </div>

      <div className="calendar-grid">
        {dayLabels.map((d) => (
          <div key={d} className="calendar-day-label">{d}</div>
        ))}
        {days.map((day) => {
          const dayTasks = getTasksForDay(day);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const otherMonth = !isSameMonth(day, currentMonth);
          return (
            <div
              key={day.toISOString()}
              className={`calendar-day ${isToday(day) ? 'today' : ''} ${isSelected ? 'selected' : ''} ${otherMonth ? 'other-month' : ''}`}
              onClick={() => handleDayClick(day)}
              id={`cal-day-${format(day, 'yyyy-MM-dd')}`}
            >
              <span className="day-num">{format(day, 'd')}</span>
              {dayTasks.length > 0 && (
                <div className="day-dots">
                  {dayTasks.slice(0, 3).map((t) => (
                    <div
                      key={t._id}
                      className="day-dot"
                      style={{
                        background: t.priority === 'urgent' ? 'var(--accent-pink)'
                          : t.priority === 'high' ? 'var(--accent-red)'
                          : t.priority === 'medium' ? 'var(--accent-orange)'
                          : 'var(--accent-emerald)'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarView;
