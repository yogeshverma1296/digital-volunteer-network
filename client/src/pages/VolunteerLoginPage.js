import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function VolunteerLoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/volunteer-login', form);
      login(data.user, data.token);
      navigate('/volunteer-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-orb auth-orb--1" style={{ background: 'var(--green)' }}></div>
        <div className="auth-orb auth-orb--2" style={{ background: '#0EA5E9' }}></div>
      </div>
      <div className="auth-card">
        <Link to="/" className="auth-logo">
          <span className="logo-mark">V</span>
          <span className="logo-text">olunteer<em>Net</em></span>
        </Link>

        {/* Volunteer badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(14,165,233,0.12)', border: '1px solid rgba(14,165,233,0.3)',
          color: '#38BDF8', padding: '6px 14px', borderRadius: 100,
          fontSize: 13, fontWeight: 500, marginBottom: 20
        }}>
          <span style={{ fontSize: 16 }}>🙋</span> Volunteer Portal
        </div>

        <h1 className="auth-title">Welcome Back!</h1>
        <p className="auth-sub">Sign in to view your tasks and track your impact</p>

        {error && <div className="auth-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="yourname@example.com" required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
          </div>
          <div className="auth-hint">
            <span>Demo: priya@example.com / password</span>
          </div>
          <button type="submit" className="auth-btn" disabled={loading} style={{ background: 'linear-gradient(135deg, #0EA5E9, #0284C7)' }}>
            {loading ? <span className="btn-loader"></span> : '🚀 Sign In as Volunteer'}
          </button>
        </form>

        <div className="auth-footer-links">
          <p>New volunteer? <Link to="/signup">Register here</Link></p>
          <p>Are you an admin? <Link to="/login">Admin Login</Link></p>
          <p><Link to="/">← Back to Home</Link></p>
        </div>
      </div>
    </div>
  );
}
