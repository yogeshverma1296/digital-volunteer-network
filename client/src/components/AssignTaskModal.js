import React, { useState, useEffect } from 'react';
import axios from 'axios';

const categories = ['Education', 'Healthcare', 'Environment', 'Community', 'Digital Access', 'Inclusion', 'Fundraising', 'Event Management', 'Content Creation', 'Other'];

const ALL_SKILLS = [
  'Web Development', 'Mobile Apps', 'Graphic Design', 'Data Analysis', 'Cybersecurity', 'AI & ML', 'Video Editing', 'Photography',
  'Teaching', 'Tutoring', 'Curriculum Design', 'Language Training', 'Special Needs Education', 'Career Counselling',
  'First Aid', 'Medical Assistance', 'Mental Health Support', 'Nutrition Advice', 'Elder Care', 'Disability Support',
  'Community Organising', 'Event Management', 'Social Media', 'Content Writing', 'Public Speaking', 'Translation',
  'Waste Management', 'Tree Plantation', 'Climate Advocacy', 'Recycling Drives', 'Wildlife Conservation',
  'Fundraising', 'Legal Aid', 'Financial Literacy', 'Logistics', 'Crisis Management', 'Food Distribution',
];

export default function AssignTaskModal({ volunteer, onClose, onSuccess }) {
  const [allVolunteers, setAllVolunteers] = useState([]);
  const [filteredVolunteers, setFilteredVolunteers] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    required_skill: '',
    priority: 'medium',
    assigned_to: volunteer?.id || '',
    due_date: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedVol, setSelectedVol] = useState(volunteer || null);
  const [volSearch, setVolSearch] = useState('');

  useEffect(() => {
    fetchVolunteers();
  }, []);

  useEffect(() => {
    filterVolunteersBySkill(form.required_skill, volSearch);
  }, [form.required_skill, allVolunteers, volSearch]);

  const fetchVolunteers = async () => {
    try {
      const { data } = await axios.get('/api/volunteers');
      const active = data.filter(v => v.status === 'active');
      setAllVolunteers(active);
      setFilteredVolunteers(active);
    } catch (err) {}
  };

  const filterVolunteersBySkill = (skill, search) => {
    let result = allVolunteers;
    if (skill) {
      result = result.filter(v =>
        v.skills && v.skills.toLowerCase().includes(skill.toLowerCase())
      );
    }
    if (search) {
      result = result.filter(v =>
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        (v.location || '').toLowerCase().includes(search.toLowerCase())
      );
    }
    setFilteredVolunteers(result);
    // If current selection no longer in filtered list, clear it
    if (skill && selectedVol && !result.find(v => v.id === selectedVol.id)) {
      setSelectedVol(null);
      setForm(f => ({ ...f, assigned_to: '' }));
    }
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillChange = e => {
    const skill = e.target.value;
    setForm(prev => ({ ...prev, required_skill: skill, assigned_to: '' }));
    setSelectedVol(null);
  };

  const selectVolunteer = (v) => {
    setSelectedVol(v);
    setForm(f => ({ ...f, assigned_to: v.id }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.assigned_to) { setError('Please select a volunteer to assign the task to.'); return; }
    setError(''); setLoading(true);
    try {
      await axios.post('/api/tasks', form);
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to assign task.');
    } finally {
      setLoading(false);
    }
  };

  const matchScore = (v) => {
    if (!form.required_skill || !v.skills) return 0;
    return v.skills.toLowerCase().includes(form.required_skill.toLowerCase()) ? 1 : 0;
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal__header">
          <h3>Assign New Task</h3>
          <button className="modal__close" onClick={onClose}>✕</button>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}

        <form className="modal__form" onSubmit={handleSubmit}>
          {/* Task details */}
          <div>
            <label>Task Title *</label>
            <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Conduct digital literacy workshop" required />
          </div>
          <div>
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Describe what needs to be done, location, expected outcome..." rows={3}></textarea>
          </div>
          <div className="modal__row">
            <div>
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="">Select category</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">🟢 Low</option>
                <option value="medium">🔵 Medium</option>
                <option value="high">🟡 High</option>
                <option value="urgent">🔴 Urgent</option>
              </select>
            </div>
          </div>
          <div className="modal__row">
            <div>
              <label>Required Skill</label>
              <select name="required_skill" value={form.required_skill} onChange={handleSkillChange}>
                <option value="">Any skill (show all)</option>
                {ALL_SKILLS.sort().map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label>Due Date</label>
              <input type="date" name="due_date" value={form.due_date} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          {/* Volunteer selector with skill-based filtering */}
          <div>
            <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Assign To * {form.required_skill && <span style={{ color: 'var(--green)', fontWeight: 600 }}>— Filtered by: {form.required_skill}</span>}</span>
              <span style={{ fontSize: 11, color: 'var(--slate)', fontWeight: 400 }}>{filteredVolunteers.length} volunteer{filteredVolunteers.length !== 1 ? 's' : ''} {form.required_skill ? 'with this skill' : 'available'}</span>
            </label>

            {/* Search within volunteers */}
            <input
              placeholder="🔍 Search volunteers by name or location..."
              value={volSearch}
              onChange={e => setVolSearch(e.target.value)}
              style={{ marginBottom: 10 }}
            />

            {/* Selected volunteer chip */}
            {selectedVol && (
              <div style={{ background: 'var(--green-light)', border: '1.5px solid var(--green)', borderRadius: 10, padding: '10px 14px', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {selectedVol.avatar || selectedVol.name.slice(0,2).toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>✓ {selectedVol.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--green-dark)' }}>{selectedVol.location || 'No location'}</div>
                </div>
                <button type="button" onClick={() => { setSelectedVol(null); setForm(f => ({...f, assigned_to: ''})); }} style={{ background: 'none', border: 'none', color: 'var(--slate)', cursor: 'pointer', fontSize: 14 }}>✕</button>
              </div>
            )}

            {/* Volunteer list */}
            <div style={{ maxHeight: 200, overflowY: 'auto', border: '1.5px solid var(--silver)', borderRadius: 10, background: '#fff' }}>
              {filteredVolunteers.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--slate)', fontSize: 13 }}>
                  {form.required_skill ? `No active volunteers with "${form.required_skill}" skill. Try a different skill or show all.` : 'No active volunteers found.'}
                </div>
              ) : (
                filteredVolunteers.map(v => {
                  const isSelected = form.assigned_to === v.id;
                  const hasSkill = form.required_skill && v.skills && v.skills.toLowerCase().includes(form.required_skill.toLowerCase());
                  const volSkills = v.skills ? v.skills.split(',').map(s => s.trim()).slice(0, 4) : [];
                  return (
                    <div
                      key={v.id}
                      onClick={() => selectVolunteer(v)}
                      style={{
                        padding: '12px 14px',
                        borderBottom: '1px solid #F0F4F8',
                        cursor: 'pointer',
                        background: isSelected ? 'var(--green-light)' : hasSkill ? '#FAFFFE' : '#fff',
                        display: 'flex', alignItems: 'center', gap: 12,
                        transition: 'background 0.15s',
                      }}
                    >
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: isSelected ? 'var(--green)' : 'var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                        {v.avatar || v.name.slice(0,2).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 500, fontSize: 14, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 6 }}>
                          {v.name}
                          {hasSkill && <span style={{ fontSize: 10, background: 'var(--green)', color: '#fff', padding: '1px 7px', borderRadius: 100, fontWeight: 700 }}>✓ SKILL MATCH</span>}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--slate)', marginBottom: 4 }}>
                          {v.location || 'No location'} {v.availability ? `· ${v.availability}` : ''} {v.experience ? `· ${v.experience}` : ''}
                        </div>
                        {volSkills.length > 0 && (
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {volSkills.map((s, i) => (
                              <span key={i} style={{
                                fontSize: 10, padding: '2px 7px', borderRadius: 100,
                                background: (form.required_skill && s.toLowerCase() === form.required_skill.toLowerCase()) ? 'rgba(0,200,150,0.15)' : '#F0F4F8',
                                color: (form.required_skill && s.toLowerCase() === form.required_skill.toLowerCase()) ? 'var(--green-dark)' : 'var(--slate)',
                                fontWeight: (form.required_skill && s.toLowerCase() === form.required_skill.toLowerCase()) ? 700 : 400,
                                border: (form.required_skill && s.toLowerCase() === form.required_skill.toLowerCase()) ? '1px solid var(--green)' : '1px solid transparent',
                              }}>{s}</span>
                            ))}
                            {v.skills && v.skills.split(',').length > 4 && (
                              <span style={{ fontSize: 10, color: 'var(--slate)' }}>+{v.skills.split(',').length - 4} more</span>
                            )}
                          </div>
                        )}
                      </div>
                      {isSelected && <span style={{ color: 'var(--green)', fontSize: 18, fontWeight: 700 }}>✓</span>}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="modal__actions">
            <button type="button" className="modal__btn modal__btn--secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="modal__btn modal__btn--primary" disabled={loading || !form.assigned_to}>
              {loading ? <span className="btn-loader"></span> : '✓ Assign Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
