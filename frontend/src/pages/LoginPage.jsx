import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Password123!');
  const [demoAccounts, setDemoAccounts] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest('/auth/demo-accounts')
      .then((data) => setDemoAccounts(data.accounts || []))
      .catch(() => {});
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function quickLogin(demoEmail) {
    setError('');
    setSubmitting(true);
    try {
      await login(demoEmail, 'Password123!');
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '24px auto' }}>
      <div className="grid-2">
        <div className="card">
          <h2 style={{ marginBottom: 6 }}>Sign In to NeuralHire</h2>
          <p className="page-subtitle" style={{ marginBottom: 18 }}>
            Access Freelancer, Client, Admin, or Manager dashboards.
          </p>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p style={{ marginTop: 14, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            New to the platform?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Create a Freelancer or Client account
            </Link>
          </p>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 6 }}>Quick Demo Role Accounts</h3>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Click any role below to sign in instantly (demo password: <code>Password123!</code>).
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {demoAccounts.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => quickLogin(acc.email)}
                className="btn btn-secondary"
                style={{ justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
                disabled={submitting}
              >
                <span>{acc.label}</span>
                <span className="chip" style={{ textTransform: 'uppercase' }}>{acc.role}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
