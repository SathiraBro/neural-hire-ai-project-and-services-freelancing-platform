import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

export default function ServicesPage() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category_id: '1', title: '', description: '', base_price: '1200', delivery_days: '10' });
  const [error, setError] = useState('');

  function loadServices() {
    const qs = categoryId ? `?category_id=${categoryId}` : '';
    apiRequest(`/services${qs}`).then(setServices).catch((err) => setError(err.message));
  }

  useEffect(() => {
    apiRequest('/skills/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    loadServices();
  }, [categoryId]);

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/services', {
        method: 'POST',
        body: JSON.stringify({
          category_id: Number(form.category_id),
          title: form.title,
          description: form.description,
          base_price: Number(form.base_price),
          delivery_days: Number(form.delivery_days)
        })
      });
      setShowModal(false);
      setForm({ category_id: '1', title: '', description: '', base_price: '1200', delivery_days: '10' });
      loadServices();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(serviceId) {
    try {
      await apiRequest(`/services/${serviceId}`, { method: 'DELETE' });
      loadServices();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Services Catalog</h1>
          <p className="page-subtitle">Pre-scoped AI solution packages offered by verified platform freelancers.</p>
        </div>
        {user?.role === 'freelancer' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Publish AI Service
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar">
        <select className="form-control" style={{ width: 240 }} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All AI Categories</option>
          {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
        </select>
      </div>

      <div className="grid-3">
        {services.map((s) => (
          <div key={s.service_id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="chip">{s.category_name}</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.delivery_days} days delivery</span>
            </div>
            <h3 style={{ fontSize: '1.05rem' }}>{s.title}</h3>
            <p style={{ fontSize: '0.88rem', color: '#334155', flex: 1 }}>{s.description}</p>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              By <Link to={`/freelancers/${s.freelancer_id}`} style={{ color: 'var(--primary)', fontWeight: 600 }}>{s.freelancer_name}</Link> (★ {Number(s.avg_rating || 0).toFixed(2)})
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)' }}>
              <strong style={{ fontSize: '1.08rem' }}>${s.base_price}</strong>
              {user?.freelancer_id === s.freelancer_id && (
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.service_id)}>
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <Modal title="Publish New AI Service" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label className="form-label">Service Title</label>
              <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">AI Category</label>
              <select className="form-control" value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Base Price ($ USD)</label>
                <input type="number" className="form-control" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Days</label>
                <input type="number" min="1" className="form-control" value={form.delivery_days} onChange={(e) => setForm({ ...form, delivery_days: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Service</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
