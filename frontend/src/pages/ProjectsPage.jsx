import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [filters, setFilters] = useState({ search: '', category_id: '', status: '' });
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    category_id: '1',
    title: '',
    description: '',
    budget_min: '1000',
    budget_max: '2000',
    deadline_date: '2027-03-15',
    selectedSkillIds: [],
    reqTitle: '',
    reqDetail: ''
  });

  function loadProjects() {
    const qs = new URLSearchParams();
    if (filters.search) qs.set('search', filters.search);
    if (filters.category_id) qs.set('category_id', filters.category_id);
    if (filters.status) qs.set('status', filters.status);
    apiRequest(`/projects?${qs.toString()}`)
      .then(setProjects)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    Promise.all([apiRequest('/skills/categories'), apiRequest('/skills')])
      .then(([cats, sks]) => {
        setCategories(cats);
        setSkills(sks);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProjects();
  }, [filters.category_id, filters.status]);

  function toggleSkill(skillId) {
    setForm((prev) => {
      const exists = prev.selectedSkillIds.includes(skillId);
      return {
        ...prev,
        selectedSkillIds: exists
          ? prev.selectedSkillIds.filter((id) => id !== skillId)
          : [...prev.selectedSkillIds, skillId]
      };
    });
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/projects', {
        method: 'POST',
        body: JSON.stringify({
          category_id: Number(form.category_id),
          title: form.title,
          description: form.description,
          budget_min: Number(form.budget_min),
          budget_max: Number(form.budget_max),
          deadline_date: form.deadline_date,
          required_skills: form.selectedSkillIds.map((id) => ({ skill_id: id, required_level: 'advanced' })),
          requirements: form.reqTitle
            ? [{ requirement_title: form.reqTitle, requirement_detail: form.reqDetail || form.reqTitle, priority: 'high' }]
            : []
        })
      });
      setShowCreate(false);
      setForm({
        category_id: '1',
        title: '',
        description: '',
        budget_min: '1000',
        budget_max: '2000',
        deadline_date: '2027-03-15',
        selectedSkillIds: [],
        reqTitle: '',
        reqDetail: ''
      });
      loadProjects();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Projects</h1>
          <p className="page-subtitle">Browse posted AI initiatives, inspect requirements, and submit freelancer proposals.</p>
        </div>
        {user?.role === 'client' && (
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={16} /> Post AI Project
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar card" style={{ padding: 14 }}>
        <div style={{ display: 'flex', flex: '1 1 240px', gap: 8 }}>
          <input
            className="form-control"
            placeholder="Search projects or organizations..."
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
          <button className="btn btn-secondary" onClick={loadProjects}><Search size={16} /></button>
        </div>
        <select
          className="form-control"
          style={{ width: 210 }}
          value={filters.category_id}
          onChange={(e) => setFilters((f) => ({ ...f, category_id: e.target.value }))}
        >
          <option value="">All AI Categories</option>
          {categories.map((c) => (
            <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
          ))}
        </select>
        <select
          className="form-control"
          style={{ width: 170 }}
          value={filters.status}
          onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="disputed">Disputed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="grid-3">
        {projects.map((p) => (
          <div key={p.project_id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span className="chip">{p.category_name}</span>
              <StatusBadge status={p.project_status} />
            </div>
            <div>
              <Link to={`/projects/${p.project_id}`}>
                <h3 style={{ fontSize: '1.08rem', color: 'var(--text)', marginBottom: 4 }}>{p.title}</h3>
              </Link>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {p.organization_name} • {p.client_country}
              </div>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#334155', flex: 1 }}>
              {p.description.length > 130 ? `${p.description.slice(0, 130)}...` : p.description}
            </p>
            {p.required_skills && (
              <div className="chips-row">
                {p.required_skills.split(', ').map((sk) => (
                  <span key={sk} className="chip" style={{ background: '#f1f5f9', color: '#334155' }}>{sk}</span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid var(--border)', fontSize: '0.84rem' }}>
              <strong>${p.budget_min} – ${p.budget_max}</strong>
              <span style={{ color: 'var(--text-muted)' }}>{p.proposal_count} proposals</span>
              <Link to={`/projects/${p.project_id}`} className="btn btn-primary btn-sm">Details</Link>
            </div>
          </div>
        ))}
      </div>

      {showCreate && (
        <Modal title="Post New AI Project (Stored Procedure)" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleCreateProject}>
            <div className="form-group">
              <label className="form-label">Project Title</label>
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
            <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div className="form-group">
                <label className="form-label">Min Budget ($)</label>
                <input type="number" className="form-control" value={form.budget_min} onChange={(e) => setForm({ ...form, budget_min: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Max Budget ($)</label>
                <input type="number" className="form-control" value={form.budget_max} onChange={(e) => setForm({ ...form, budget_max: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Deadline</label>
                <input type="date" className="form-control" value={form.deadline_date} onChange={(e) => setForm({ ...form, deadline_date: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Required AI Skills</label>
              <div className="chips-row" style={{ maxHeight: 120, overflowY: 'auto', padding: 8, border: '1px solid var(--border)', borderRadius: 8 }}>
                {skills.map((s) => {
                  const active = form.selectedSkillIds.includes(s.skill_id);
                  return (
                    <button
                      key={s.skill_id}
                      type="button"
                      onClick={() => toggleSkill(s.skill_id)}
                      className="chip"
                      style={{
                        border: 'none',
                        cursor: 'pointer',
                        background: active ? 'var(--primary)' : '#f1f5f9',
                        color: active ? '#fff' : '#334155'
                      }}
                    >
                      {s.skill_name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Primary Deliverable Requirement</label>
              <input className="form-control" placeholder="e.g., Model F1-score >= 0.90 on test dataset" value={form.reqTitle} onChange={(e) => setForm({ ...form, reqTitle: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Publish Project</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
