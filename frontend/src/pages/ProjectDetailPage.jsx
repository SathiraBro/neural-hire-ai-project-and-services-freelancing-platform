import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [proposalForm, setProposalForm] = useState({ cover_letter: '', proposed_amount: '', estimated_days: '14' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function loadDetail() {
    apiRequest(`/projects/${id}`)
      .then((data) => {
        setProject(data);
        setProposalForm((prev) => ({
          ...prev,
          proposed_amount: prev.proposed_amount || String(data.budget_min || 1500)
        }));
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadDetail();
  }, [id, user]);

  async function submitProposal(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/proposals', {
        method: 'POST',
        body: JSON.stringify({
          project_id: Number(id),
          cover_letter: proposalForm.cover_letter,
          proposed_amount: Number(proposalForm.proposed_amount),
          estimated_days: Number(proposalForm.estimated_days)
        })
      });
      setMessage('Proposal submitted successfully!');
      setProposalForm({ cover_letter: '', proposed_amount: String(project.budget_min), estimated_days: '14' });
      loadDetail();
    } catch (err) {
      setError(err.message);
    }
  }

  async function acceptProposal(proposalId) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/proposals/${proposalId}/accept`, { method: 'POST', body: JSON.stringify({}) });
      setMessage('Proposal accepted! Trigger automatically updated project status to In Progress.');
      loadDetail();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateProposalStatus(proposalId, status) {
    try {
      await apiRequest(`/proposals/${proposalId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ proposal_status: status })
      });
      loadDetail();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleRequirement(reqId) {
    try {
      await apiRequest(`/projects/requirements/${reqId}/toggle`, { method: 'PATCH' });
      loadDetail();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!project) return <div className="card">Loading project details...</div>;

  const isOwner = user?.role === 'client' && user.client_id === project.client_id;
  const alreadyProposed = user?.role === 'freelancer' && project.proposals?.length > 0;

  return (
    <div>
      <Link to="/projects" className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={15} /> Back to Projects
      </Link>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span className="chip">{project.category_name}</span>
            <StatusBadge status={project.project_status} />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>
            Budget: ${project.budget_min} – ${project.budget_max}
          </div>
        </div>
        <h1 className="page-title" style={{ marginBottom: 6 }}>{project.title}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 14 }}>
          Posted by <strong>{project.organization_name}</strong> ({project.contact_name}) • {project.industry} • Deadline: {String(project.deadline_date).slice(0, 10)}
        </p>
        <p style={{ marginBottom: 16 }}>{project.description}</p>

        <h4 style={{ marginBottom: 8 }}>Required AI Skills</h4>
        <div className="chips-row">
          {project.required_skills?.map((sk) => (
            <span key={sk.skill_id} className="chip">
              {sk.skill_name} ({sk.required_level})
            </span>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Project Deliverables & Requirements</h3>
          {project.requirements?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No formal requirements listed.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {project.requirements.map((reqItem) => (
                <div
                  key={reqItem.requirement_id}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}
                >
                  <button
                    type="button"
                    disabled={!user}
                    onClick={() => toggleRequirement(reqItem.requirement_id)}
                    style={{ background: 'none', border: 'none', cursor: user ? 'pointer' : 'default', color: reqItem.is_met ? 'var(--success)' : 'var(--text-muted)', marginTop: 2 }}
                  >
                    {reqItem.is_met ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{reqItem.requirement_title}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{reqItem.requirement_detail}</div>
                  </div>
                  <StatusBadge status={reqItem.priority === 'critical' ? 'rejected' : 'neutral'} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Assignment & Payment Status</h3>
          {project.assignment ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div><strong>Assigned Freelancer:</strong> {project.assignment.freelancer_name}</div>
              <div><strong>Agreed Amount:</strong> ${project.assignment.agreed_amount}</div>
              <div><strong>Outstanding Balance (UDF):</strong> ${project.assignment.outstanding_balance}</div>
              <div><strong>Assignment Status:</strong> <StatusBadge status={project.assignment.assignment_status} /></div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: 4 }}>
                  <span>Progress</span>
                  <strong>{project.assignment.progress_percent}%</strong>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${project.assignment.progress_percent}%` }} />
                </div>
              </div>
              <Link to="/assignments" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>
                Manage Assignment & Payments
              </Link>
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No freelancer assigned yet. Waiting for client selection from proposals.</p>
          )}
        </div>
      </div>

      {user?.role === 'freelancer' && project.project_status === 'open' && !alreadyProposed && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ marginBottom: 12 }}>Submit Freelancer Proposal</h3>
          <form onSubmit={submitProposal}>
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Proposed Amount ($ USD)</label>
                <input
                  type="number"
                  className="form-control"
                  value={proposalForm.proposed_amount}
                  onChange={(e) => setProposalForm({ ...proposalForm, proposed_amount: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Estimated Delivery (Days)</label>
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  value={proposalForm.estimated_days}
                  onChange={(e) => setProposalForm({ ...proposalForm, estimated_days: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Technical Cover Letter</label>
              <textarea
                rows={3}
                className="form-control"
                value={proposalForm.cover_letter}
                onChange={(e) => setProposalForm({ ...proposalForm, cover_letter: e.target.value })}
                placeholder="Outline your AI architecture, relevant benchmarks, and milestone plan..."
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Submit Proposal</button>
          </form>
        </div>
      )}

      {project.proposals && project.proposals.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Proposals ({project.proposals.length})</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Freelancer</th>
                  <th>Cover Letter</th>
                  <th>Bid</th>
                  <th>Days</th>
                  <th>Status</th>
                  {isOwner && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {project.proposals.map((pr) => (
                  <tr key={pr.proposal_id}>
                    <td>
                      <Link to={`/freelancers/${pr.freelancer_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {pr.freelancer_name}
                      </Link>
                      {pr.avg_rating !== undefined && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>★ {Number(pr.avg_rating).toFixed(2)}</div>
                      )}
                    </td>
                    <td style={{ maxWidth: 340 }}>{pr.cover_letter}</td>
                    <td><strong>${pr.proposed_amount}</strong></td>
                    <td>{pr.estimated_days}d</td>
                    <td><StatusBadge status={pr.proposal_status} /></td>
                    {isOwner && (
                      <td>
                        {project.project_status === 'open' && ['pending', 'shortlisted'].includes(pr.proposal_status) && (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-success btn-sm" onClick={() => acceptProposal(pr.proposal_id)}>Accept</button>
                            {pr.proposal_status === 'pending' && (
                              <button className="btn btn-secondary btn-sm" onClick={() => updateProposalStatus(pr.proposal_id, 'shortlisted')}>Shortlist</button>
                            )}
                            <button className="btn btn-danger btn-sm" onClick={() => updateProposalStatus(pr.proposal_id, 'rejected')}>Reject</button>
                          </div>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
