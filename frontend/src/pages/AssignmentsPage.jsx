import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function load() {
    apiRequest('/assignments').then(setAssignments).catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function updateAssignment(id, progress_percent, assignment_status) {
    setError('');
    setMessage('');
    try {
      await apiRequest(`/assignments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ progress_percent, assignment_status })
      });
      setMessage('Assignment updated! Completion triggers automatically close the project and update freelancer counters.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Project Assignments & Tracking</h1>
          <p className="page-subtitle">Track active deliverables, progress percentages, and milestone completions.</p>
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
                <th>Client / Freelancer</th>
                <th>Agreed / Paid / Due</th>
                <th>Progress</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a.assignment_id}>
                  <td>
                    <Link to={`/projects/${a.project_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                      {a.project_title}
                    </Link>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {a.category_name} • Due {String(a.due_date).slice(0, 10)}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.organization_name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>→ {a.freelancer_name}</div>
                  </td>
                  <td>
                    <div><strong>${a.agreed_amount}</strong> agreed</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Paid: ${a.total_paid ?? 0} | Bal: ${a.outstanding_balance ?? 0}
                    </div>
                  </td>
                  <td style={{ minWidth: 150 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                      <span>{a.progress_percent}%</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${a.progress_percent}%` }} />
                    </div>
                  </td>
                  <td><StatusBadge status={a.assignment_status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {user?.role === 'freelancer' && a.assignment_status === 'active' && (
                        <>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => updateAssignment(a.assignment_id, Math.min(100, a.progress_percent + 20), 'active')}
                          >
                            +20% Progress
                          </button>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => updateAssignment(a.assignment_id, 100, 'submitted')}
                          >
                            Submit Work
                          </button>
                        </>
                      )}
                      {(user?.role === 'client' || user?.role === 'admin') && ['active', 'submitted'].includes(a.assignment_status) && (
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => updateAssignment(a.assignment_id, 100, 'completed')}
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {assignments.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No assignments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
