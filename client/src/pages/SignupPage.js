import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AuthPages.css';

const SKILL_CATEGORIES = [
  { category: '💻 Technology', skills: ['Web Development', 'Mobile Apps', 'Graphic Design', 'Data Analysis', 'Cybersecurity', 'AI & ML', 'Video Editing', 'Photography'] },
  { category: '📚 Education', skills: ['Teaching', 'Tutoring', 'Curriculum Design', 'Language Training', 'Special Needs Education', 'Career Counselling'] },
  { category: '❤️ Healthcare', skills: ['First Aid', 'Medical Assistance', 'Mental Health Support', 'Nutrition Advice', 'Elder Care', 'Disability Support'] },
  { category: '🌍 Community & Outreach', skills: ['Community Organising', 'Event Management', 'Social Media', 'Content Writing', 'Public Speaking', 'Translation'] },
  { category: '🌱 Environment', skills: ['Waste Management', 'Tree Plantation', 'Climate Advocacy', 'Recycling Drives', 'Wildlife Conservation'] },
  { category: '🤝 Support Services', skills: ['Fundraising', 'Legal Aid', 'Financial Literacy', 'Logistics', 'Crisis Management', 'Food Distribution'] },
];

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'', location:'', bio:'', skills:[], availability:'', experience:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleSkill = skill => {
    setForm(prev => ({ ...prev, skills: prev.skills.includes(skill) ? prev.skills.filter(s => s !== skill) : [...prev.skills, skill] }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (!form.name || !form.email || !form.password) { setError('Name, email, and password are required.'); return; }
      if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    }
    if (step === 2 && form.skills.length === 0) { setError('Please select at least one skill.'); return; }
    setError('');
    setStep(s => s + 1);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await axios.post('/api/auth/signup', { ...form, skills: form.skills.join(', ') });
      setSuccess('Registration successful! You can now log in and see your assigned tasks.');
      setTimeout(() => navigate('/volunteer-login'), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page auth-page--wide">
      <div className="auth-bg">
        <div className="auth-orb auth-orb--1"></div>
        <div className="auth-orb auth-orb--2"></div>
      </div>
      <div className="auth-card auth-card--wide" style={{ maxWidth: 720 }}>
        <Link to="/" className="auth-logo">
          <span className="logo-mark">V</span>
          <span className="logo-text">olunteer<em>Net</em></span>
        </Link>

        <div className="step-indicator">
          {['Basic Info', 'Your Skills', 'Final Details'].map((label, i) => (
            <div key={i} className={`step-dot-wrap ${step > i+1 ? 'done' : step === i+1 ? 'active' : ''}`}>
              <div className="step-dot">{step > i+1 ? '✓' : i+1}</div>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <h1 className="auth-title">{step===1 ? 'Create Your Account' : step===2 ? 'Select Your Skills' : 'Almost Done!'}</h1>
        <p className="auth-sub">{step===1 ? 'Fill in your basic details to get started' : step===2 ? 'Choose skills so admins can assign you the right tasks' : 'Add a few final details about your volunteering experience'}</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        {!success && (
          <>
            {step === 1 && (
              <div className="auth-form">
                <div className="form-row">
                  <div className="form-group"><label>Full Name *</label><input name="name" value={form.name} onChange={handleChange} placeholder="Priya Sharma" /></div>
                  <div className="form-group"><label>Email Address *</label><input type="email" name="email" value={form.email} onChange={handleChange} placeholder="priya@example.com" /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label>Password *</label><input type="password" name="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" /></div>
                  <div className="form-group"><label>Phone Number</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="+91-98765-43210" /></div>
                </div>
                <div className="form-group"><label>Location (City, State)</label><input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Ludhiana, Punjab" /></div>
                <button type="button" className="auth-btn" onClick={nextStep}>Continue →</button>
              </div>
            )}

            {step === 2 && (
              <div className="auth-form">
                <div className="skills-selected-bar">
                  <span>{form.skills.length} skill{form.skills.length !== 1 ? 's' : ''} selected</span>
                  {form.skills.length > 0 && (
                    <div className="selected-pills">
                      {form.skills.map(s => <span key={s} className="selected-pill" onClick={() => toggleSkill(s)}>{s} ✕</span>)}
                    </div>
                  )}
                </div>
                <div className="skill-categories">
                  {SKILL_CATEGORIES.map(cat => (
                    <div key={cat.category} className="skill-cat">
                      <div className="skill-cat__label">{cat.category}</div>
                      <div className="skill-tags">
                        {cat.skills.map(skill => (
                          <button type="button" key={skill} className={`skill-tag ${form.skills.includes(skill) ? 'skill-tag--active' : ''}`} onClick={() => toggleSkill(skill)}>{skill}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ display:'flex', gap:12, marginTop:8 }}>
                  <button type="button" className="auth-btn" style={{ background:'rgba(255,255,255,0.08)', flex:'0 0 auto', width:120 }} onClick={() => setStep(1)}>← Back</button>
                  <button type="button" className="auth-btn" onClick={nextStep} style={{ flex:1 }}>Continue →</button>
                </div>
              </div>
            )}

            {step === 3 && (
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Availability</label>
                  <select name="availability" value={form.availability} onChange={handleChange}>
                    <option value="">Select availability</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends only</option>
                    <option value="Weekdays & Weekends">Both Weekdays &amp; Weekends</option>
                    <option value="Flexible">Fully Flexible</option>
                    <option value="Remote Only">Remote tasks only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Prior Volunteering Experience</label>
                  <select name="experience" value={form.experience} onChange={handleChange}>
                    <option value="">Select experience level</option>
                    <option value="None">No prior experience</option>
                    <option value="Beginner">Beginner (less than 1 year)</option>
                    <option value="Intermediate">Intermediate (1–3 years)</option>
                    <option value="Experienced">Experienced (3+ years)</option>
                  </select>
                </div>
                <div className="form-group"><label>Short Bio</label><textarea name="bio" value={form.bio} onChange={handleChange} placeholder="Tell us about yourself and why you want to volunteer..." rows={3}></textarea></div>
                <div className="auth-hint"><strong style={{color:'var(--green)'}}>Your Skills ({form.skills.length}):</strong> {form.skills.length > 0 ? form.skills.join(', ') : 'None selected'}</div>
                <div style={{ display:'flex', gap:12 }}>
                  <button type="button" className="auth-btn" style={{ background:'rgba(255,255,255,0.08)', flex:'0 0 auto', width:120 }} onClick={() => setStep(2)}>← Back</button>
                  <button type="submit" className="auth-btn" disabled={loading} style={{ flex:1 }}>{loading ? <span className="btn-loader"></span> : '✓ Create Volunteer Account'}</button>
                </div>
              </form>
            )}
          </>
        )}

        <div className="auth-footer-links">
          <p>Already registered? <Link to="/volunteer-login">Volunteer Login</Link></p>
          <p>Are you an admin? <Link to="/login">Admin Login</Link></p>
          <p><Link to="/">← Back to Home</Link></p>
        </div>
      </div>
    </div>
  );
}
