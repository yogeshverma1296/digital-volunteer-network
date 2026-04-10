import React, { useState, useEffect } from 'react';
import axios from 'axios';

const statusColor = { pending: 'amber', in_progress: 'blue', completed: 'green', cancelled: 'rose' };
const priorityClass = { low: 'low', medium: 'medium', high: 'high', urgent: 'urgent' };

export default function TasksPage({ refreshKey, setRefreshKey }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editTask, setEditTask] = useState(null);

  useEffect(() => { fetchTasks(); }, [refreshKey]);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/tasks');
      setTasks(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/tasks/${id}/status`, { status });
      fetchTasks();
      setRefreshKey(k => k + 1);
    } catch (err) {}
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await axios.delete(`/api/tasks/${id}`);
      fetchTasks();
      setRefreshKey(k => k + 1);
    } catch (err) {}
  };

  const filtered = tasks
    .filter(t => filter === 'all' || t.status === filter)
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()) || (t.volunteer_name || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="section-card">
        <div className="section-card__header">
          <h3>All Tasks ({tasks.length})</h3>
        </div>
        <div className="filters">
          <input className="search-input" placeholder="🔍 Search tasks..." value={search} onChange={e => setSearch(e.target.value)} />
          {['all','pending','in_progress','completed','cancelled'].map(f => (
            <button key={f} className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`} onClick={() => setFilter(f)}>
              {f.replace('_',' ').replace(/^\w/, c => c.toUpperCase())}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--slate)' }}>Loading tasks...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">📋</div>
            <h4>No tasks found</h4>
            <p>Use the "Assign Task" button to create your first task</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="vol-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Assigned To</th>
                  <th>Category</th>
                  <th>Skill Required</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(task => (
                  <tr key={task.id}>
                    <td>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{task.title}</div>
                        {task.description && <div style={{ fontSize: 12, color: 'var(--slate)', marginTop: 2, maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{task.description}</div>}
                      </div>
                    </td>
                    <td>
                      {task.volunteer_name ? (
                        <div className="vol-name">
                          <div className="vol-avatar" style={{ width: 30, height: 30, fontSize: 10 }}>{task.volunteer_avatar || task.volunteer_name.slice(0,2).toUpperCase()}</div>
                          <span style={{ fontSize: 13 }}>{task.volunteer_name}</span>
                        </div>
                      ) : <span style={{ color: 'var(--silver)' }}>Unassigned</span>}
                    </td>
                    <td>{task.category ? <span className="badge badge--violet">{task.category}</span> : <span style={{ color: 'var(--silver)' }}>—</span>}</td>
                    <td>{task.required_skill ? <span className="badge badge--green" style={{fontSize:11}}>{task.required_skill}</span> : <span style={{ color: 'var(--silver)' }}>—</span>}</td>
                    <td>
                      <span className={`priority-dot priority-dot--${task.priority}`}>{task.priority}</span>
                    </td>
                    <td>
                      <span className={`badge badge--${statusColor[task.status] || 'slate'}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--slate)' }}>
                      {task.due_date ? new Date(task.due_date).toLocaleDateString('en-IN', { day:'numeric', month:'short' }) : <span style={{color:'var(--silver)'}}>—</span>}
                    </td>
                    <td>
                      <div className="action-btns">
                        <select
                          value={task.status}
                          onChange={e => updateStatus(task.id, e.target.value)}
                          style={{ fontSize:12, padding:'5px 8px', borderRadius:8, border:'1px solid var(--silver)', cursor:'pointer', outline:'none' }}>
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button className="action-btn action-btn--danger" onClick={() => deleteTask(task.id)}>✕</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
