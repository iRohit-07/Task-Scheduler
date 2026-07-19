import { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, overdue: 0, upcoming: [] });
  const [loading, setLoading] = useState(false);

  const fetchTasks = useCallback(async (filters = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') params.append(k, v); });
      const { data } = await api.get(`/tasks?${params}`);
      setTasks(data.tasks);
    } catch (err) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks/stats');
      setStats(data);
    } catch {
      // silently fail
    }
  }, []);

  const createTask = async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    setTasks((prev) => [data.task, ...prev]);
    fetchStats();
    toast.success('Task created! ✅');
    return data.task;
  };

  const updateTask = async (id, taskData) => {
    const { data } = await api.put(`/tasks/${id}`, taskData);
    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    fetchStats();
    toast.success('Task updated');
    return data.task;
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    fetchStats();
    toast.success('Task deleted');
  };

  const toggleTask = async (id) => {
    const { data } = await api.patch(`/tasks/${id}/toggle`);
    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    fetchStats();
    if (data.task.isCompleted) toast.success('Task completed! 🎉');
  };

  return (
    <TaskContext.Provider value={{
      tasks, stats, loading,
      fetchTasks, fetchStats,
      createTask, updateTask, deleteTask, toggleTask,
    }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTasks must be used within TaskProvider');
  return ctx;
};
