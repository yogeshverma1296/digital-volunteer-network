import React, { useState, useEffect } from 'react';
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import DashboardHome from '../components/DashboardHome';
import VolunteersPage from '../components/VolunteersPage';
import TasksPage from '../components/TasksPage';
import AssignTaskModal from '../components/AssignTaskModal';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedVolunteer, setSelectedVolunteer] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchStats();
  }, [refreshKey]);

  const fetchStats = async () => {
    try {
      const { data } = await axios.get('/api/tasks/stats/dashboard');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const openAssignModal = (volunteer = null) => {
    setSelectedVolunteer(volunteer);
    setShowAssignModal(true);
  };

  const onTaskAssigned = () => {
    setShowAssignModal(false);
    setSelectedVolunteer(null);
    setRefreshKey(k => k + 1);
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: '⊞', end: true },
    { to: '/dashboard/volunteers', label: 'Volunteers', icon: '👥' },
    { to: '/dashboard/tasks', label: 'Tasks', icon: '✓' },
  ];

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__logo">
          <span className="logo-mark">V</span>
          <span className="logo-text">olunteer<em>Net</em></span>
        </div>

        <nav className="sidebar__nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
              onClick={() => setSidebarOpen(false)}>
              <span className="sidebar__icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button className="sidebar__assign-btn" onClick={() => openAssignModal()}>
          <span>+</span> Assign Task
        </button>

        <div className="sidebar__user">
          <div className="user-avatar">{user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}</div>
          <div className="user-info">
            <strong>{user?.name}</strong>
            <span>Administrator</span>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">⏻</button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Main content */}
      <main className="dashboard__main">
        <header className="dashboard__header">
          <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <span></span><span></span><span></span>
          </button>
          <div className="header__title">
            <h2>Welcome back, {user?.name?.split(' ')[0]}!</h2>
            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <button className="header__assign-btn" onClick={() => openAssignModal()}>
            + Assign Task
          </button>
        </header>

        <div className="dashboard__content">
          <Routes>
            <Route index element={<DashboardHome stats={stats} refreshKey={refreshKey} openAssignModal={openAssignModal} />} />
            <Route path="volunteers" element={<VolunteersPage openAssignModal={openAssignModal} refreshKey={refreshKey} />} />
            <Route path="tasks" element={<TasksPage refreshKey={refreshKey} setRefreshKey={setRefreshKey} />} />
          </Routes>
        </div>
      </main>

      {showAssignModal && (
        <AssignTaskModal
          volunteer={selectedVolunteer}
          onClose={() => { setShowAssignModal(false); setSelectedVolunteer(null); }}
          onSuccess={onTaskAssigned}
        />
      )}
    </div>
  );
}
