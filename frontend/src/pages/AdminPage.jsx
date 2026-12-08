import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);
  const [catForm, setCatForm] = useState({ category_name: '', description: '' });
  const [skillForm, setSkillForm] = useState({ category_id: '1', skill_name: '', description: '' });
  const [error, setError] = useState('');

  function loadAll() {
    Promise.all([
      apiRequest('/admin/users'),
      apiRequest('/skills/categories'),
      apiRequest('/skills')
    ])
      .then(([u, c, s]) => {
        setUsers(u);
        setCategories(c);
        setSkills(s);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function toggleUserStatus(user) {
    const nextStatus = user.account_status === 'active' ? 'suspended' : 'active';
    await apiRequest(`/admin/users/${user.user_id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ account_status: nextStatus })
    });
    loadAll();
  }

  async function toggleVerifyClient(clientId, current) {
    await apiRequest(`/admin/clients/${clientId}/verify`, {
      method: 'PATCH',
      body: JSON.stringify({ verified_status: !current })
    });
    loadAll();
  }

  async function addCategory(e) {
    e.preventDefault();
    await apiRequest('/skills/categories', { method: 'POST', body: JSON.stringify(catForm) });
    setCatForm({ category_name: '', description: '' });
    loadAll();
  }

  async function addSkill(e) {
    e.preventDefault();
    await apiRequest('/skills', {
      method: 'POST',
      body: JSON.stringify({ ...skillForm, category_id: Number(skillForm.category_id) })
    });
    setSkillForm({ category_id: '1', skill_name: '', description: '' });
    loadAll();
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Administrative Console</h1>
          <p className="page-subtitle">Manage user accounts, verify client organizations, and curate AI categories & skills.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>Platform Accounts ({users.length})</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Profile / Organization</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id}>
                  <td>#{u.user_id}</td>
                  <td>{u.email}</td>
                  <td>{u.freelancer_name || u.organization_name || 'Staff Account'}</td>
                  <td><span className="chip" style={{ textTransform: 'uppercase' }}>{u.role}</span></td>
                  <td><StatusBadge status={u.account_status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {u.role !== 'admin' && (
                        <button className="btn btn-secondary btn-sm" onClick={() => toggleUserStatus(u)}>
                          {u.account_status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                      {u.client_id && (
                        <button className="btn btn-primary btn-sm" onClick={() => toggleVerifyClient(u.client_id, u.verified_status)}>
                          {u.verified_status ? 'Verified ✓' : 'Verify Client'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>AI Categories ({categories.length})</h3>
          <form onSubmit={addCategory} style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <input className="form-control" style={{ flex: 1 }} placeholder="Category Name" value={catForm.category_name} onChange={(e) => setCatForm({ ...catForm, category_name: e.target.value })} required />
            <input className="form-control" style={{ flex: 1 }} placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} required />
            <button className="btn btn-primary btn-sm"><Plus size={15} /> Add</button>
          </form>
          <div className="chips-row">
            {categories.map((c) => <span key={c.category_id} className="chip">{c.category_name}</span>)}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>AI Skills Catalog ({skills.length})</h3>
          <form onSubmit={addSkill} style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
            <select className="form-control" style={{ width: 150 }} value={skillForm.category_id} onChange={(e) => setSkillForm({ ...skillForm, category_id: e.target.value })}>
              {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
            </select>
            <input className="form-control" style={{ flex: 1 }} placeholder="Skill Name" value={skillForm.skill_name} onChange={(e) => setSkillForm({ ...skillForm, skill_name: e.target.value })} required />
            <input className="form-control" style={{ flex: 1 }} placeholder="Description" value={skillForm.description} onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })} required />
            <button className="btn btn-primary btn-sm"><Plus size={15} /> Add</button>
          </form>
          <div className="chips-row" style={{ maxHeight: 180, overflowY: 'auto' }}>
            {skills.map((s) => <span key={s.skill_id} className="chip">{s.skill_name}</span>)}
          </div>
        </div>
      </div>
    </div>
  );
}
