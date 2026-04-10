import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function VolunteersPage({ openAssignModal, refreshKey }) {
  const [volunteers, setVolunteers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => { fetchVolunteers(); }, [refreshKey]);

  const fetchVolunteers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/volunteers');
      setVolunteers(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`/api/volunteers/${id}/status`, { status });
      fetchVolunteers();
    } catch (err) {}
  };

  const deleteVolunteer = async (id) => {
    if (!window.confirm('Are you sure you want to remove this volunteer?')) return;
    try {
      await axios.delete(`/api/volunteers/${id}`);
      fetchVolunteers();
    } catch (err) {}
  };

  // Collect all unique skills for filter
  const allSkills = [...new Set(
    volunteers.flatMap(v => v.skills ? v.skills.split(',').map(s => s.trim()) : [])
  )].filter(Boolean).sort();

  const filtered = volunteers
    .filter(v => filter === 'all' || v.status === filter)
    .filter(v => !search || v.name.toLowerCase().includes(search.toLowerCase()) || v.email.toLowerCase().includes(search.toLowerCase()))
    .filter(v => !skillFilter || (v.skills && v.skills.toLowerCase().includes(skillFilter.toLowerCase())));

  return (
    <div>
      <div className="section-card">
        <div className="section-card__header">
          <h3>All Volunteers ({volunteers.length})</h3>
          <div style={{ fontSize: 13, color: 'var(--slate)' }}>
            {volunteers.filter(v => v.status === 'active').length} active · {volunteers.filter(v => v.status === 'inactive').length} inactive · {volunteers.filter(v => v.status === 'pending').length} pending
          </div>
        </div>

        {/* Filters */}
        <div className="filters" style={{ flexWrap: 'wrap', rowGap: 10 }}>
          <input className="search-input" placeholder="🔍 Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
          <select
            value={skillFilter}
            onChange={e => setSkillFilter(e.target.value)}
            style={{ padding: '8px 14px', borderRadius: 100, border: '1.5px solid var(--silver)', fontSize: 13, outline: 'none', cursor: 'pointer', background: '#fff', color: skillFilter ? 'var(--green)' : 'var(--slate)' }}
          >
            <option value="">All Skills</option>
            {allSkills.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          {['all','active','inactive','pending'].map(f => (
            <button key={f} className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--slate)' }}>Loading volunteers...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state__icon">👥</div>
            <h4>No volunteers found</h4>
            <p>{search || skillFilter ? 'Try a different filter' : 'Volunteers will appear after they register'}</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="vol-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Skills</th>
                  <th>Availability</th>
                  <th>Experience</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(v => {
                  const skills = v.skills ? v.skills.split(',').map(s => s.trim()).filter(Boolean) : [];
                  const showAll = expanded === v.id;
                  const visibleSkills = showAll ? skills : skills.slice(0, 3);
                  return (
                    <tr key={v.id}>
                      <td>
                        <div className="vol-name">
                          <div className="vol-avatar">{v.avatar || v.name.slice(0,2).toUpperCase()}</div>
                          <div>
                            <strong>{v.name}</strong>
                            <span>{v.email}</span>
                            {v.phone && <span style={{ display:'block', fontSize: 11, color: 'var(--silver)' }}>{v.phone}</span>}
                          </div>
                        </div>
                      </td>
                      <td style={{ maxWidth: 240 }}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {skills.length === 0
                            ? <span style={{color:'var(--silver)'}}>No skills listed</span>
                            : visibleSkills.map((s, i) => (
                              <span key={i} className="badge badge--slate" style={{ fontSize: 11 }}>{s}</span>
                            ))
                          }
                          {skills.length > 3 && (
                            <button
                              onClick={() => setExpanded(expanded === v.id ? null : v.id)}
                              style={{ fontSize: 11, background: 'none', border: 'none', color: 'var(--green)', cursor: 'pointer', padding: '2px 4px', fontWeight: 600 }}>
                              {showAll ? '▲ less' : `+${skills.length - 3} more`}
                            </button>
                          )}
                        </div>
                      </td>
                      <td style={{ fontSize: 13 }}>{v.availability || <span style={{color:'var(--silver)'}}>—</span>}</td>
                      <td style={{ fontSize: 13 }}>{v.experience || <span style={{color:'var(--silver)'}}>—</span>}</td>
                      <td style={{ fontSize: 13, color: 'var(--slate)' }}>{v.location || <span style={{color:'var(--silver)'}}>—</span>}</td>
                      <td>
                        <span className={`badge badge--${v.status === 'active' ? 'green' : v.status === 'inactive' ? 'rose' : 'amber'}`}>
                          {v.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-btns">
                          <button className="action-btn action-btn--primary" onClick={() => openAssignModal(v)}>Assign Task</button>
                          <select
                            value={v.status}
                            onChange={e => updateStatus(v.id, e.target.value)}
                            style={{ fontSize:12, padding:'5px 8px', borderRadius:8, border:'1px solid var(--silver)', cursor:'pointer', outline:'none' }}>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="pending">Pending</option>
                          </select>
                          <button className="action-btn action-btn--danger" onClick={() => deleteVolunteer(v.id)}>✕</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
