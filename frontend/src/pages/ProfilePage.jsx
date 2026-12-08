import React, { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [allSkills, setAllSkills] = useState([]);
  const [skillForm, setSkillForm] = useState({ skill_id: '', proficiency_level: 'advanced', years_experience: '2' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function loadProfile() {
    if (user?.role === 'freelancer') {
      Promise.all([apiRequest('/freelancers/me/profile'), apiRequest('/skills')])
        .then(([prof, sks]) => {
          setProfile(prof);
          setAllSkills(sks);
          if (sks[0] && !skillForm.skill_id) {
            setSkillForm((prev) => ({ ...prev, skill_id: String(sks[0].skill_id) }));
          }
        })
        .catch((err) => setError(err.message));
    } else if (user?.role === 'client') {
      apiRequest('/clients/me/profile')
        .then(setProfile)
        .catch((err) => setError(err.message));
    }
  }

  useEffect(() => {
    loadProfile();
  }, [user]);

  async function saveProfile(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const endpoint = user.role === 'freelancer' ? '/freelancers/me/profile' : '/clients/me/profile';
      await apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(profile) });
      setMessage('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    }
  }

  async function addSkill(e) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/freelancers/me/skills', {
        method: 'POST',
        body: JSON.stringify({
          skill_id: Number(skillForm.skill_id),
          proficiency_level: skillForm.proficiency_level,
          years_experience: Number(skillForm.years_experience)
        })
      });
      loadProfile();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeSkill(skillId) {
    try {
      await apiRequest(`/freelancers/me/skills/${skillId}`, { method: 'DELETE' });
      loadProfile();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!profile) return <div className="card">Loading profile...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Maintain your account information and AI specialization details.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 14 }}>Profile Details</h3>
          <form onSubmit={saveProfile}>
            {user.role === 'freelancer' ? (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-control" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Headline</label>
                  <input className="form-control" value={profile.headline} onChange={(e) => setProfile({ ...profile, headline: e.target.value })} required />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Hourly Rate ($)</label>
                    <input type="number" className="form-control" value={profile.hourly_rate} onChange={(e) => setProfile({ ...profile, hourly_rate: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Availability</label>
                    <select className="form-control" value={profile.availability_status} onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })}>
                      <option value="available">Available</option>
                      <option value="busy">Busy</option>
                      <option value="unavailable">Unavailable</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea rows={3} className="form-control" value={profile.bio || ''} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Contact Name</label>
                  <input className="form-control" value={profile.contact_name} onChange={(e) => setProfile({ ...profile, contact_name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Organization Name</label>
                  <input className="form-control" value={profile.organization_name} onChange={(e) => setProfile({ ...profile, organization_name: e.target.value })} required />
                </div>
                <div className="grid-2" style={{ gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label">Industry</label>
                    <input className="form-control" value={profile.industry} onChange={(e) => setProfile({ ...profile, industry: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Country</label>
                    <input className="form-control" value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} required />
                  </div>
                </div>
              </>
            )}
            <button type="submit" className="btn btn-primary">Save Profile</button>
          </form>
        </div>

        {user.role === 'freelancer' && (
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>My AI Skills ({profile.skills?.length || 0})</h3>
            <form onSubmit={addSkill} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
              <select className="form-control" style={{ flex: '1 1 180px' }} value={skillForm.skill_id} onChange={(e) => setSkillForm({ ...skillForm, skill_id: e.target.value })}>
                {allSkills.map((s) => <option key={s.skill_id} value={s.skill_id}>{s.skill_name}</option>)}
              </select>
              <select className="form-control" style={{ width: 130 }} value={skillForm.proficiency_level} onChange={(e) => setSkillForm({ ...skillForm, proficiency_level: e.target.value })}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
              <button type="submit" className="btn btn-primary btn-sm"><Plus size={15} /> Add</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {profile.skills?.map((sk) => (
                <div key={sk.skill_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}>
                  <div>
                    <strong>{sk.skill_name}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {sk.category_name} • {sk.proficiency_level} • {sk.years_experience} yrs
                    </div>
                  </div>
                  <button className="btn btn-danger btn-sm" onClick={() => removeSkill(sk.skill_id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
