import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const statusColor = { pending: '#F59E0B', in_progress: '#0EA5E9', completed: '#00C896', cancelled: '#F43F5E' };

export default function DashboardHome({ stats, refreshKey, openAssignModal }) {
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentVolunteers, setRecentVolunteers] = useState([]);

  useEffect(() => {
    fetchRecent();
  }, [refreshKey]);

  const fetchRecent = async () => {
    try {
      const [tasksRes, volsRes] = await Promise.all([
        axios.get('/api/tasks'),
        axios.get('/api/volunteers')
      ]);
      setRecentTasks(tasksRes.data.slice(0, 5));
      setRecentVolunteers(volsRes.data.slice(0, 5));
    } catch (err) {
      console.error(err);
    }
  };

  const statCards = stats ? [
    { label: 'Total Volunteers', value: stats.total_volunteers || 0, icon: '👥', color: '#E0F2FE', change: `${stats.active_volunteers || 0} active` },
    { label: 'Total Tasks', value: stats.total_tasks || 0, icon: '📋', color: '#DCFCE7', change: `${stats.pending || 0} pending` },
    { label: 'Completed', value: stats.completed || 0, icon: '✅', color: '#D1FAE5', change: 'Tasks done' },
    { label: 'Urgent Tasks', value: stats.urgent_tasks || 0, icon: '🚨', color: '#FEE2E2', change: 'Need attention' },
  ] : [];

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.patch(`/api/tasks/${taskId}/status`, { status });
      fetchRecent();
    } catch (err) {}
  };

  return (
    <div>
      {/* Stat Cards */}
      <div className="stat-cards">
        {statCards.map((card, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-card__icon" style={{ background: card.color }}>
              {card.icon}
            </div>
            <div>
              <div className="stat-card__value">{card.value}</div>
              <div className="stat-card__label">{card.label}</div>
              <div className="stat-card__change">{card.change}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Recent Tasks */}
        <div className="section-card">
          <div className="section-card__header">
            <h3>Recent Tasks</h3>
            <Link to="/dashboard/tasks" className="see-all">See all →</Link>
          </div>
          {recentTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">📋</div>
              <h4>No tasks yet</h4>
              <p>Click "Assign Task" to get started</p>
            </div>
          ) : (
            <div className="task-list">
              {recentTasks.map(task => (
                <div className="task-item" key={task.id}>
                  <div className="task-item__status-dot" style={{ background: statusColor[task.status] || '#ccc' }}></div>
                  <div className="task-item__content">
                    <div className="task-item__title">{task.title}</div>
                    <div className="task-item__meta">
                      <span>👤 {task.volunteer_name || 'Unassigned'}</span>
                      {task.category && <span>🏷️ {task.category}</span>}
                      <span className={`badge badge--${task.status === 'completed' ? 'green' : task.status === 'in_progress' ? 'blue' : task.status === 'cancelled' ? 'rose' : 'amber'}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  {task.status === 'pending' && (
                    <button className="action-btn action-btn--primary" onClick={() => updateTaskStatus(task.id, 'in_progress')} style={{fontSize:'11px',padding:'5px 10px'}}>
                      Start
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Volunteers */}
        <div className="section-card">
          <div className="section-card__header">
            <h3>Recent Volunteers</h3>
            <Link to="/dashboard/volunteers" className="see-all">See all →</Link>
          </div>
          {recentVolunteers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">👥</div>
              <h4>No volunteers yet</h4>
              <p>Volunteers will appear after they sign up</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentVolunteers.map(v => (
                <div key={v.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', background: 'var(--fog)' }}>
                  <div className="vol-avatar" style={{ width: 38, height: 38, fontSize: 12 }}>{v.avatar || v.name?.slice(0,2).toUpperCase()}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 500, fontSize: 14, color: 'var(--ink)' }}>{v.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--slate)' }}>{v.location || 'Location not set'}</div>
                  </div>
                  <span className={`badge badge--${v.status === 'active' ? 'green' : 'slate'}`}>{v.status}</span>
                  <button className="action-btn action-btn--primary" style={{fontSize:'11px',padding:'5px 10px'}} onClick={() => openAssignModal(v)}>Assign</button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      {stats && (
        <div className="section-card">
          <div className="section-card__header">
            <h3>Task Progress Overview</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            {[
              { label: 'Pending', value: stats.pending || 0, total: stats.total_tasks || 1, color: '#F59E0B' },
              { label: 'In Progress', value: stats.in_progress || 0, total: stats.total_tasks || 1, color: '#0EA5E9' },
              { label: 'Completed', value: stats.completed || 0, total: stats.total_tasks || 1, color: '#00C896' },
              { label: 'Cancelled', value: stats.cancelled || 0, total: stats.total_tasks || 1, color: '#F43F5E' },
            ].map((item, i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: item.color }}>{item.value}</div>
                <div style={{ fontSize: 13, color: 'var(--slate)', marginBottom: 8 }}>{item.label}</div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--fog)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.round((item.value / item.total) * 100)}%`, background: item.color, borderRadius: 3, transition: 'width 0.5s ease' }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
