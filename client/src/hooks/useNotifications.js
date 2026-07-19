import { useEffect, useRef, useCallback } from 'react';
import { useTasks } from '../context/TaskContext';

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const notifiedIds = new Set();

export const useNotifications = () => {
  const { tasks } = useTasks();
  const permissionRef = useRef(Notification.permission);

  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'granted') return true;
    const permission = await Notification.requestPermission();
    permissionRef.current = permission;
    return permission === 'granted';
  }, []);

  const sendNotification = useCallback((title, body, tag) => {
    if (Notification.permission !== 'granted') return;
    const n = new Notification(title, {
      body,
      tag,
      icon: '/favicon.svg',
      badge: '/favicon.svg',
      silent: false,
    });
    n.onclick = () => { window.focus(); n.close(); };
  }, []);

  // Check tasks every 30 seconds
  useEffect(() => {
    const check = () => {
      const now = new Date();
      tasks.forEach((task) => {
        if (task.isCompleted || notifiedIds.has(task._id)) return;
        const due = new Date(task.dueDate);
        const diff = due - now;

        // Overdue notification
        if (diff < 0 && diff > -60000) {
          notifiedIds.add(task._id);
          sendNotification(
            '🚨 Task Overdue!',
            `"${task.title}" was due just now!`,
            `overdue-${task._id}`
          );
          return;
        }

        // 15-min reminder
        if (diff > 0 && diff <= FIFTEEN_MINUTES) {
          const mins = Math.round(diff / 60000);
          notifiedIds.add(task._id);
          sendNotification(
            `⏰ Reminder: ${task.title}`,
            `Due in ${mins} minute${mins !== 1 ? 's' : ''}`,
            `reminder-${task._id}`
          );
        }
      });
    };

    const interval = setInterval(check, 30000);
    check(); // run immediately
    return () => clearInterval(interval);
  }, [tasks, sendNotification]);

  return { requestPermission };
};
