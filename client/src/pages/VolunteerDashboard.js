import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './VolunteerDashboard.css';

const STATUS_CONFIG = {
  pending:     { label: 'Pending',     color: '#F59E0B', bg: '#FEF3C7', textColor: '#B45309', icon: '⏳' },
  in_progress: { label: 'In Progress', color: '#0EA5E9', bg: '#EFF6FF', textColor: '#1D4ED8', icon: '🔄' },
  completed:   { label: 'Completed',   color: '#00C896', bg: '#D1FAE5', textColor: '#065F46', icon: '✅' },
  cancelled:   { label: 'Cancelled',   color: '#F43F5E', bg: '#FFF1F2', textColor: '#BE123C', icon: '❌' },
};

const PRIORITY_CONFIG = {
  low:    { label: 'Low',    color: '#94A3B8', dot: '#94A3B8' },
  medium: { label: 'Medium', color: '#0EA5E9', dot: '#0EA5E9' },
  high:   { label: 'High',   color: '#F59E0B', dot: '#F59E0B' },
  urgent: { label: 'Urgent', color: '#F43F5E', dot: '#F43F5E' },
};

export default function VolunteerDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks'); // tasks | profile
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (user?.id) {
      fetchTasks();
      fetchProfile();
    }
  }, [user]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`/api/tasks/volunteer/${user.id}`);
      setTasks(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchProfile = async () => {
    try {
      const { data } = await axios.get(`/api/volunteers/${user.id}`);
      setProfile(data);
    } catch (err) {}
  };

  const handleLogout = () => { logout(); navigate('/volunteer-login'); };

  const updateTaskStatus = async (taskId, status) => {
    setUpdatingId(taskId);
    try {
      await axios.patch(`/api/tasks/${taskId}/status`, { status });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
      if (selectedTask?.id === taskId) setSelectedTask(prev => ({ ...prev, status }));
    } catch (err) { alert('Failed to update status'); }
    finally { setUpdatingId(null); }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  const filtered = tasks
    .filter(t => filter === 'all' || t.status === filter)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || (t.category || '').toLowerCase().includes(search.toLowerCase()));

  const initials = user?.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';

  const isOverdue = (task) => {
    if (!task.due_date || task.status === 'completed' || task.status === 'cancelled') return false;
    return new Date(task.due_date) < new Date();
  };

  return (
    <div className="vdash">
      {/* Sidebar */}
      <aside className={`vdash__sidebar ${sidebarOpen ? 'vdash__sidebar--open' : ''}`}>
        <div className="vdash__logo">
          <span className="logo-mark">V</span>
          <span className="logo-text">olunteer<em>Net</em></span>
        </div>

        <div className="vdash__vol-card">
          <div className="vdash__avatar">{initials}</div>
          <div className="vdash__vol-info">
            <strong>{user?.name}</strong>
            <span>Volunteer</span>
          </div>
          <div className={`vdash__status-dot ${profile?.status === 'active' ? 'vdash__status-dot--active' : ''}`}></div>
        </div>

        <nav className="vdash__nav">
          <button className={`vdash__nav-link ${activeTab === 'tasks' ? 'vdash__nav-link--active' : ''}`} onClick={() => { setActiveTab('tasks'); setSidebarOpen(false); }}>
            <span>📋</span> My Tasks
            {stats.pending > 0 && <span className="nav-badge">{stats.pending}</span>}
          </button>
          <button className={`vdash__nav-link ${activeTab === 'profile' ? 'vdash__nav-link--active' : ''}`} onClick={() => { setActiveTab('profile'); setSidebarOpen(false); }}>
            <span>👤</span> My Profile
          </button>
        </nav>

        {/* Mini stats */}
        <div className="vdash__mini-stats">
          <div className="vdash__mini-stat">
            <span style={{ color: '#F59E0B', fontWeight: 700 }}>{stats.pending}</span>
            <span>Pending</span>
          </div>
          <div className="vdash__mini-stat">
            <span style={{ color: '#0EA5E9', fontWeight: 700 }}>{stats.in_progress}</span>
            <span>In Progress</span>
          </div>
          <div className="vdash__mini-stat">
            <span style={{ color: '#00C896', fontWeight: 700 }}>{stats.completed}</span>
            <span>Completed</span>
          </div>
        </div>

        <button className="vdash__logout" onClick={handleLogout}>⏻ Sign Out</button>
      </aside>

      {sidebarOpen && <div className="vdash__overlay" onClick={() => setSidebarOpen(false)}></div>}

      {/* Main */}
      <main className="vdash__main">
        {/* Header */}
        <header className="vdash__header">
          <button className="vdash__burger" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <span></span><span></span><span></span>
          </button>
          <div>
            <h2>
              {activeTab === 'tasks' ? 'My Tasks' : 'My Profile'}
            </h2>
            <p>{activeTab === 'tasks' ? `${stats.total} total tasks assigned to you` : 'Your volunteer profile & skills'}</p>
          </div>
          <div className="vdash__header-right">
            <div className="vdash__avatar vdash__avatar--sm">{initials}</div>
          </div>
        </header>

        <div className="vdash__content">
          {/* ===== TASKS TAB ===== */}
          {activeTab === 'tasks' && (
            <>
              {/* Stat cards */}
              <div className="vdash__stat-row">
                {[
                  { label: 'Total Tasks', value: stats.total, icon: '📋', color: '#EFF6FF', iconColor: '#3B82F6' },
                  { label: 'Pending', value: stats.pending, icon: '⏳', color: '#FEF9C3', iconColor: '#EAB308' },
                  { label: 'In Progress', value: stats.in_progress, icon: '🔄', color: '#E0F2FE', iconColor: '#0EA5E9' },
                  { label: 'Completed', value: stats.completed, icon: '✅', color: '#D1FAE5', iconColor: '#10B981' },
                ].map((s, i) => (
                  <div className="vdash__stat" key={i}>
                    <div className="vdash__stat-icon" style={{ background: s.color }}>{s.icon}</div>
                    <div>
                      <div className="vdash__stat-val">{s.value}</div>
                      <div className="vdash__stat-label">{s.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div className="vdash__filters">
                <input className="vdash__search" placeholder="🔍 Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
                <div className="vdash__filter-btns">
                  {['all', 'pending', 'in_progress', 'completed', 'cancelled'].map(f => (
                    <button key={f} className={`vdash__filter ${filter === f ? 'vdash__filter--active' : ''}`} onClick={() => setFilter(f)}>
                      {f === 'all' ? 'All' : f.replace('_', ' ').replace(/^\w/, c => c.toUpperCase())}
                    </button>
                  ))}
                </div>
              </div>

              {/* Task Cards */}
              {loading ? (
                <div className="vdash__loading"><div className="vdash__spinner"></div><p>Loading your tasks...</p></div>
              ) : filtered.length === 0 ? (
                <div className="vdash__empty">
                  <div className="vdash__empty-icon">📭</div>
                  <h3>{tasks.length === 0 ? 'No tasks assigned yet' : 'No tasks match your filter'}</h3>
                  <p>{tasks.length === 0 ? 'An admin will assign tasks to you based on your skills. Check back soon!' : 'Try a different filter or search term.'}</p>
                </div>
              ) : (
                <div className="vdash__task-grid">
                  {filtered.map(task => {
                    const sc = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
                    const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
                    const overdue = isOverdue(task);
                    return (
                      <div key={task.id} className={`vdash__task-card ${overdue ? 'vdash__task-card--overdue' : ''}`} onClick={() => setSelectedTask(task)}>
                        <div className="vtask__header">
                          <span className="vtask__category">{task.category || 'General'}</span>
                          <span className="vtask__status" style={{ background: sc.bg, color: sc.textColor }}>
                            {sc.icon} {sc.label}
                          </span>
                        </div>
                        <h4 className="vtask__title">{task.title}</h4>
                        {task.description && <p className="vtask__desc">{task.description}</p>}
                        <div className="vtask__meta">
                          <span className="vtask__priority" style={{ color: pc.dot }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: pc.dot, display: 'inline-block', marginRight: 4 }}></span>
                            {pc.label}
                          </span>
                          {task.due_date && (
                            <span className={`vtask__due ${overdue ? 'vtask__due--overdue' : ''}`}>
                              📅 {overdue ? '⚠ Overdue — ' : ''}{new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                            </span>
                          )}
                          {task.admin_name && <span className="vtask__assigned-by">👤 By {task.admin_name}</span>}
                        </div>

                        {/* Quick status update */}
                        {task.status !== 'completed' && task.status !== 'cancelled' && (
                          <div className="vtask__actions" onClick={e => e.stopPropagation()}>
                            {task.status === 'pending' && (
                              <button className="vtask__btn vtask__btn--start" onClick={() => updateTaskStatus(task.id, 'in_progress')} disabled={updatingId === task.id}>
                                {updatingId === task.id ? '...' : '▶ Start Task'}
                              </button>
                            )}
                            {task.status === 'in_progress' && (
                              <button className="vtask__btn vtask__btn--done" onClick={() => updateTaskStatus(task.id, 'completed')} disabled={updatingId === task.id}>
                                {updatingId === task.id ? '...' : '✓ Mark Complete'}
                              </button>
                            )}
                          </div>
                        )}

                        {task.status === 'completed' && (
                          <div className="vtask__completed-badge">🎉 Great work! Task completed.</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* ===== PROFILE TAB ===== */}
          {activeTab === 'profile' && profile && (
            <div className="vdash__profile">
              <div className="vprofile__hero">
                <div className="vprofile__avatar">{initials}</div>
                <div className="vprofile__info">
                  <h3>{profile.name}</h3>
                  <p>{profile.email}</p>
                  <div className="vprofile__badges">
                    <span className={`vprofile__badge ${profile.status === 'active' ? 'vprofile__badge--green' : 'vprofile__badge--slate'}`}>
                      {profile.status === 'active' ? '🟢' : '⚪'} {profile.status}
                    </span>
                    <span className="vprofile__badge vprofile__badge--slate">📋 {stats.total} Tasks</span>
                    <span className="vprofile__badge vprofile__badge--green">✅ {stats.completed} Completed</span>
                  </div>
                </div>
              </div>

              <div className="vprofile__grid">
                <div className="vprofile__section">
                  <h4>📇 Contact Info</h4>
                  <div className="vprofile__field"><span>Email</span><strong>{profile.email}</strong></div>
                  <div className="vprofile__field"><span>Phone</span><strong>{profile.phone || 'Not provided'}</strong></div>
                  <div className="vprofile__field"><span>Location</span><strong>{profile.location || 'Not provided'}</strong></div>
                  <div className="vprofile__field"><span>Joined</span><strong>{new Date(profile.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</strong></div>
                </div>

                <div className="vprofile__section">
                  <h4>📊 Task Summary</h4>
                  {Object.entries(STATUS_CONFIG).map(([key, sc]) => {
                    const count = tasks.filter(t => t.status === key).length;
                    return (
                      <div key={key} className="vprofile__stat-row">
                        <span>{sc.icon} {sc.label}</span>
                        <div className="vprofile__stat-bar">
                          <div style={{ width: stats.total ? `${(count / stats.total) * 100}%` : '0%', background: sc.color }}></div>
                        </div>
                        <strong style={{ color: sc.color }}>{count}</strong>
                      </div>
                    );
                  })}
                </div>

                {profile.skills && (
                  <div className="vprofile__section vprofile__section--full">
                    <h4>⚡ Your Skills</h4>
                    <div className="vprofile__skills">
                      {profile.skills.split(',').map(s => s.trim()).filter(Boolean).map((skill, i) => (
                        <span key={i} className="vprofile__skill-tag">{skill}</span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.bio && (
                  <div className="vprofile__section vprofile__section--full">
                    <h4>💬 About Me</h4>
                    <p className="vprofile__bio">{profile.bio}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="vtask-modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="vtask-modal" onClick={e => e.stopPropagation()}>
            <div className="vtask-modal__header">
              <div>
                <span className="vtask__category" style={{ fontSize: 12 }}>{selectedTask.category || 'General'}</span>
                <h3>{selectedTask.title}</h3>
              </div>
              <button className="vtask-modal__close" onClick={() => setSelectedTask(null)}>✕</button>
            </div>

            <div className="vtask-modal__body">
              {selectedTask.description && (
                <div className="vtask-modal__field">
                  <label>Description</label>
                  <p>{selectedTask.description}</p>
                </div>
              )}
              <div className="vtask-modal__row">
                <div className="vtask-modal__field">
                  <label>Status</label>
                  <span className="vtask__status" style={{ background: STATUS_CONFIG[selectedTask.status]?.bg, color: STATUS_CONFIG[selectedTask.status]?.textColor, display:'inline-flex' }}>
                    {STATUS_CONFIG[selectedTask.status]?.icon} {STATUS_CONFIG[selectedTask.status]?.label}
                  </span>
                </div>
                <div className="vtask-modal__field">
                  <label>Priority</label>
                  <span style={{ color: PRIORITY_CONFIG[selectedTask.priority]?.color, fontWeight: 600 }}>
                    ● {PRIORITY_CONFIG[selectedTask.priority]?.label}
                  </span>
                </div>
              </div>
              <div className="vtask-modal__row">
                {selectedTask.due_date && (
                  <div className="vtask-modal__field">
                    <label>Due Date</label>
                    <span className={isOverdue(selectedTask) ? 'vtask__due--overdue' : ''}>
                      {isOverdue(selectedTask) ? '⚠ Overdue — ' : ''}
                      {new Date(selectedTask.due_date).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}
                    </span>
                  </div>
                )}
                {selectedTask.admin_name && (
                  <div className="vtask-modal__field">
                    <label>Assigned By</label>
                    <span>{selectedTask.admin_name}</span>
                  </div>
                )}
              </div>
              <div className="vtask-modal__field">
                <label>Assigned On</label>
                <span>{new Date(selectedTask.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
              </div>
            </div>

            {selectedTask.status !== 'completed' && selectedTask.status !== 'cancelled' && (
              <div className="vtask-modal__actions">
                {selectedTask.status === 'pending' && (
                  <button className="vtask__btn vtask__btn--start" style={{ flex:1, padding:'13px' }} onClick={() => { updateTaskStatus(selectedTask.id, 'in_progress'); }} disabled={updatingId === selectedTask.id}>
                    {updatingId === selectedTask.id ? 'Updating...' : '▶ Start This Task'}
                  </button>
                )}
                {selectedTask.status === 'in_progress' && (
                  <button className="vtask__btn vtask__btn--done" style={{ flex:1, padding:'13px' }} onClick={() => { updateTaskStatus(selectedTask.id, 'completed'); }} disabled={updatingId === selectedTask.id}>
                    {updatingId === selectedTask.id ? 'Updating...' : '✓ Mark as Completed'}
                  </button>
                )}
              </div>
            )}
            {selectedTask.status === 'completed' && (
              <div className="vtask__completed-badge" style={{ margin:'16px 0 0', fontSize:15 }}>🎉 You completed this task!</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
