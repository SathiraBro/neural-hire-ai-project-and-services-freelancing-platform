import React, { useEffect, useState } from 'react';
import { Plus, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

export default function ReviewsPage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ assignment_id: '', rating: '5', comment: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function load() {
    Promise.all([apiRequest('/reviews'), apiRequest('/assignments')])
      .then(([revData, assignData]) => {
        setReviews(revData);
        setAssignments(assignData);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          assignment_id: Number(form.assignment_id),
          rating: Number(form.rating),
          comment: form.comment
        })
      });
      setShowModal(false);
      setForm({ assignment_id: '', rating: '5', comment: '' });
      setMessage('Review saved! Trigger trg_after_review_insert updated the freelancer average rating.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ratings & Reviews</h1>
          <p className="page-subtitle">Bidirectional feedback between clients and AI freelancers.</p>
        </div>
        {(user?.role === 'client' || user?.role === 'freelancer') && assignments.length > 0 && (
          <button
            className="btn btn-primary"
            onClick={() => {
              setForm({ assignment_id: String(assignments[0].assignment_id), rating: '5', comment: '' });
              setShowModal(true);
            }}
          >
            <Plus size={16} /> Leave Review
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid-2">
        {reviews.map((r) => (
          <div key={r.review_id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong>{r.project_title}</strong>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 700, color: '#d97706' }}>
                <Star size={15} fill="#f59e0b" color="#f59e0b" /> {r.rating}/5
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', marginBottom: 10 }}>{r.comment}</p>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              By <span className="chip">{r.reviewer_role}</span> ({r.reviewer_email}) → {r.reviewee_email}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <Modal title="Submit Assignment Review" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Project Assignment</label>
              <select className="form-control" value={form.assignment_id} onChange={(e) => setForm({ ...form, assignment_id: e.target.value })}>
                {assignments.map((a) => (
                  <option key={a.assignment_id} value={a.assignment_id}>{a.project_title} ({a.freelancer_name})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Rating (1–5 Stars)</label>
              <select className="form-control" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })}>
                <option value="5">5 — Exceptional</option>
                <option value="4">4 — Strong</option>
                <option value="3">3 — Satisfactory</option>
                <option value="2">2 — Needs Improvement</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Feedback Comment</label>
              <textarea rows={3} className="form-control" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Review</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
