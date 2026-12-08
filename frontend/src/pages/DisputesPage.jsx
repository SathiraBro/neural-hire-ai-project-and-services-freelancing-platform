import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function DisputesPage() {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [activeDispute, setActiveDispute] = useState(null);
  const [createForm, setCreateForm] = useState({ assignment_id: '', subject: '', description: '' });
  const [resolveForm, setResolveForm] = useState({ dispute_status: 'resolved', resolution_notes: '' });
  const [error, setError] = useState('');

  function load() {
    Promise.all([apiRequest('/disputes'), apiRequest('/assignments')])
      .then(([d, a]) => {
        setDisputes(d);
        setAssignments(a);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleFileDispute(e) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/disputes', {
        method: 'POST',
        body: JSON.stringify({
          assignment_id: Number(createForm.assignment_id),
          subject: createForm.subject,
          description: createForm.description
        })
      });
      setShowCreate(false);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleResolve(e) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest(`/disputes/${activeDispute.dispute_id}`, {
        method: 'PUT',
        body: JSON.stringify(resolveForm)
      });
      setActiveDispute(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Complaints & Disputes</h1>
          <p className="page-subtitle">Submit assignment issues or resolve platform disputes as an Administrator.</p>
        </div>
        {(user?.role === 'client' || user?.role === 'freelancer') && assignments.length > 0 && (
          <button
            className="btn btn-primary"
            onClick={() => {
              setCreateForm({ assignment_id: String(assignments[0].assignment_id), subject: '', description: '' });
              setShowCreate(true);
            }}
          >
            <Plus size={16} /> File Complaint
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Subject & Details</th>
                <th>Raised By</th>
                <th>Resolution Notes</th>
                <th>Status</th>
                {user?.role === 'admin' && <th>Admin Action</th>}
              </tr>
            </thead>
            <tbody>
              {disputes.map((d) => (
                <tr key={d.dispute_id}>
                  <td><strong>{d.project_title}</strong></td>
                  <td style={{ maxWidth: 300 }}>
                    <div style={{ fontWeight: 600 }}>{d.subject}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{d.description}</div>
                  </td>
                  <td>{d.raised_by_email}</td>
                  <td style={{ maxWidth: 250, fontSize: '0.84rem' }}>{d.resolution_notes || 'Pending review'}</td>
                  <td><StatusBadge status={d.dispute_status} /></td>
                  {user?.role === 'admin' && (
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                          setActiveDispute(d);
                          setResolveForm({ dispute_status: d.dispute_status, resolution_notes: d.resolution_notes || '' });
                        }}
                      >
                        Manage
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <Modal title="File a Complaint / Dispute" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleFileDispute}>
            <div className="form-group">
              <label className="form-label">Assignment</label>
              <select className="form-control" value={createForm.assignment_id} onChange={(e) => setCreateForm({ ...createForm, assignment_id: e.target.value })}>
                {assignments.map((a) => <option key={a.assignment_id} value={a.assignment_id}>{a.project_title}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-control" value={createForm.subject} onChange={(e) => setCreateForm({ ...createForm, subject: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea rows={3} className="form-control" value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Dispute</button>
          </form>
        </Modal>
      )}

      {activeDispute && (
        <Modal title={`Handle Dispute #${activeDispute.dispute_id}`} onClose={() => setActiveDispute(null)}>
          <form onSubmit={handleResolve}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-control" value={resolveForm.dispute_status} onChange={(e) => setResolveForm({ ...resolveForm, dispute_status: e.target.value })}>
                <option value="open">Open</option>
                <option value="under_review">Under Review</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Resolution Notes</label>
              <textarea rows={3} className="form-control" value={resolveForm.resolution_notes} onChange={(e) => setResolveForm({ ...resolveForm, resolution_notes: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Save Resolution</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
