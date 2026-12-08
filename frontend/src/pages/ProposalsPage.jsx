import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function ProposalsPage() {
  const { user } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function load() {
    apiRequest('/proposals').then(setProposals).catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleStatus(id, status) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/proposals/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ proposal_status: status })
      });
      setMessage(`Proposal marked as ${status}.`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAccept(id) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/proposals/${id}/accept`, { method: 'POST', body: JSON.stringify({}) });
      setMessage('Proposal accepted via sp_assign_freelancer_to_project! Project is now In Progress.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Proposals</h1>
          <p className="page-subtitle">
            {user?.role === 'freelancer'
              ? 'Track proposals you submitted for AI projects.'
              : 'Review incoming freelancer proposals and select talent for your projects.'}
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>{user?.role === 'freelancer' ? 'Client' : 'Freelancer'}</th>
                <th>Cover Letter</th>
                <th>Bid Amount</th>
                <th>Est. Days</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((pr) => (
                <tr key={pr.proposal_id}>
                  <td>
                    <Link to={`/projects/${pr.project_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                      {pr.project_title}
                    </Link>
                  </td>
                  <td>{user?.role === 'freelancer' ? pr.organization_name : pr.freelancer_name}</td>
                  <td style={{ maxWidth: 280 }}>{pr.cover_letter}</td>
                  <td><strong>${pr.proposed_amount}</strong></td>
                  <td>{pr.estimated_days}d</td>
                  <td><StatusBadge status={pr.proposal_status} /></td>
                  <td>
                    {user?.role === 'client' && pr.project_status === 'open' && ['pending', 'shortlisted'].includes(pr.proposal_status) && (
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => handleAccept(pr.proposal_id)}>Accept</button>
                        {pr.proposal_status === 'pending' && (
                          <button className="btn btn-secondary btn-sm" onClick={() => handleStatus(pr.proposal_id, 'shortlisted')}>Shortlist</button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => handleStatus(pr.proposal_id, 'rejected')}>Reject</button>
                      </div>
                    )}
                    {user?.role === 'freelancer' && ['pending', 'shortlisted'].includes(pr.proposal_status) && (
                      <button className="btn btn-secondary btn-sm" onClick={() => handleStatus(pr.proposal_id, 'withdrawn')}>Withdraw</button>
                    )}
                  </td>
                </tr>
              ))}
              {proposals.length === 0 && (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No proposals found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
