import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { stats } = useTasks();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', icon: '⚡', label: 'Dashboard' },
    { to: '/tasks', icon: '✅', label: 'All Tasks', badge: stats.overdue > 0 ? stats.overdue : null },
    { to: '/calendar', icon: '📅', label: 'Calendar' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'mobile-open' : 'mobile-closed'}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">📋</div>
          <span className="logo-text">TaskScheduler</span>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          <span className="nav-section-label">Navigation</span>
          {navItems.map(({ to, icon, label, badge }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{icon}</span>
              {label}
              {badge && <span className="nav-badge">{badge}</span>}
            </NavLink>
          ))}

          <span className="nav-section-label" style={{ marginTop: '1rem' }}>Stats</span>
          <div style={{ padding: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <StatRow label="Total Tasks" value={stats.total} color="var(--accent-purple)" />
            <StatRow label="Completed" value={stats.completed} color="var(--accent-emerald)" />
            <StatRow label="Pending" value={stats.pending} color="var(--accent-orange)" />
            <StatRow label="Overdue" value={stats.overdue} color="var(--accent-red)" />
          </div>
        </nav>

        {/* Footer */}
        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', marginBottom: '0.5rem' }}>
            <div className="avatar-btn" style={{ width: 32, height: 32, fontSize: '0.75rem', flexShrink: 0 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.email}
              </div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span>🚪</span> Log Out
          </button>
        </div>
      </aside>
    </>
  );
};

const StatRow = ({ label, value, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.3rem 0' }}>
    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{label}</span>
    <span style={{ fontSize: '0.85rem', fontWeight: 700, color }}>{value}</span>
  </div>
);

export default Sidebar;
