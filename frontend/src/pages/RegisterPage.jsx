import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('freelancer');
  const [form, setForm] = useState({
    email: '',
    password: '',
    full_name: '',
    headline: '',
    bio: '',
    hourly_rate: '60',
    experience_years: '3',
    country: 'Sri Lanka',
    portfolio_url: '',
    contact_name: '',
    organization_name: '',
    client_type: 'startup',
    industry: 'FinTech',
    website_url: ''
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register({ ...form, role });
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: 640, margin: '20px auto' }}>
      <h2 style={{ marginBottom: 6 }}>Create Account</h2>
      <p className="page-subtitle" style={{ marginBottom: 16 }}>
        Join NeuralHire as an AI Freelancer or a Client Organization.
      </p>
      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
        <button
          type="button"
          className={`btn ${role === 'freelancer' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setRole('freelancer')}
          style={{ flex: 1 }}
        >
          AI Freelancer
        </button>
        <button
          type="button"
          className={`btn ${role === 'client' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setRole('client')}
          style={{ flex: 1 }}
        >
          Client / Organization
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid-2" style={{ gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={(e) => updateField('email', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Password (min 6 chars)</label>
            <input type="password" className="form-control" value={form.password} onChange={(e) => updateField('password', e.target.value)} required />
          </div>
        </div>

        {role === 'freelancer' ? (
          <>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-control" value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input className="form-control" value={form.country} onChange={(e) => updateField('country', e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">AI Specialization Headline</label>
              <input className="form-control" value={form.headline} onChange={(e) => updateField('headline', e.target.value)} placeholder="e.g., NLP & RAG Systems Engineer" required />
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Hourly Rate (USD)</label>
                <input type="number" min="5" className="form-control" value={form.hourly_rate} onChange={(e) => updateField('hourly_rate', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Years of Experience</label>
                <input type="number" min="0" className="form-control" value={form.experience_years} onChange={(e) => updateField('experience_years', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea rows={3} className="form-control" value={form.bio} onChange={(e) => updateField('bio', e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Contact Person Name</label>
                <input className="form-control" value={form.contact_name} onChange={(e) => updateField('contact_name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Organization Name</label>
                <input className="form-control" value={form.organization_name} onChange={(e) => updateField('organization_name', e.target.value)} required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Client Type</label>
                <select className="form-control" value={form.client_type} onChange={(e) => updateField('client_type', e.target.value)}>
                  <option value="individual">Individual</option>
                  <option value="startup">Startup</option>
                  <option value="enterprise">Enterprise</option>
                  <option value="academic">Academic</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Industry</label>
                <input className="form-control" value={form.industry} onChange={(e) => updateField('industry', e.target.value)} required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Country</label>
                <input className="form-control" value={form.country} onChange={(e) => updateField('country', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Website URL</label>
                <input className="form-control" value={form.website_url} onChange={(e) => updateField('website_url', e.target.value)} placeholder="https://..." />
              </div>
            </div>
          </>
        )}

        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 6 }} disabled={submitting}>
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
      <p style={{ marginTop: 14, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
        Already registered? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
      </p>
    </div>
  );
}
