import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { useNotifications } from '../hooks/useNotifications';

const Navbar = ({ onMenuToggle }) => {
  const { user } = useAuth();
  const { stats } = useTasks();
  const { requestPermission } = useNotifications();
  const [notifGranted, setNotifGranted] = useState(Notification.permission === 'granted');

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return '☀️ Good morning';
    if (h < 17) return '🌤️ Good afternoon';
    return '🌙 Good evening';
  };

  const handleNotifClick = async () => {
    const granted = await requestPermission();
    setNotifGranted(granted);
  };

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="hamburger-btn" id="sidebar-toggle" onClick={onMenuToggle} aria-label="Toggle sidebar">
          <span /><span /><span />
        </button>
        <div className="navbar-greeting">
          {getGreeting()}, <span>{user?.name?.split(' ')[0]}</span>
        </div>
      </div>

      <div className="navbar-right">
        <button
          className="notification-btn"
          id="notification-btn"
          title={notifGranted ? 'Notifications enabled' : 'Enable notifications'}
          onClick={handleNotifClick}
        >
          {notifGranted ? '🔔' : '🔕'}
          {stats.overdue > 0 && <span className="notification-badge" />}
        </button>
        <div className="avatar-btn" title={user?.email}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
