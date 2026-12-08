import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import StatusBadge from '../components/StatusBadge';

export default function FreelancersPage() {
  const { id } = useParams();
  const [freelancers, setFreelancers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [minRating, setMinRating] = useState('');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    apiRequest('/skills').then(setSkills).catch(() => {});
  }, []);

  useEffect(() => {
    if (id) {
      apiRequest(`/freelancers/${id}`).then(setDetail).catch(() => {});
    } else {
      setDetail(null);
      runSearch();
    }
  }, [id]);

  function runSearch(skillIdsOverride = selectedSkills, ratingOverride = minRating) {
    const qs = new URLSearchParams();
    if (skillIdsOverride.length > 0) qs.set('skillIds', skillIdsOverride.join(','));
    if (ratingOverride) qs.set('minRating', ratingOverride);
    if (search) qs.set('search', search);
    apiRequest(`/freelancers?${qs.toString()}`).then(setFreelancers).catch(() => {});
  }

  function toggleSkill(skillId) {
    const next = selectedSkills.includes(skillId)
      ? selectedSkills.filter((x) => x !== skillId)
      : [...selectedSkills, skillId];
    setSelectedSkills(next);
    runSearch(next, minRating);
  }

  if (id && detail) {
    return (
      <div>
        <Link to="/freelancers" className="btn btn-secondary btn-sm" style={{ marginBottom: 16 }}>
          ← Back to Freelancers
        </Link>
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 className="page-title">{detail.full_name}</h1>
              <p style={{ color: 'var(--primary)', fontWeight: 600 }}>{detail.headline}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                {detail.country} • {detail.experience_years} yrs experience • ${detail.hourly_rate}/hr
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <StatusBadge status={detail.availability_status} />
              <div style={{ marginTop: 8, fontSize: '1.15rem', fontWeight: 800 }}>
                ★ {Number(detail.avg_rating || 0).toFixed(2)} ({detail.total_completed_projects} completed)
              </div>
            </div>
          </div>
          <p style={{ marginTop: 14 }}>{detail.bio}</p>
          <h4 style={{ marginTop: 18, marginBottom: 8 }}>Verified AI Skills</h4>
          <div className="chips-row">
            {detail.skills?.map((sk) => (
              <span key={sk.skill_id} className="chip">{sk.skill_name} • {sk.proficiency_level} ({sk.years_experience}y)</span>
            ))}
          </div>
        </div>

        <div className="grid-2">
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Offered AI Services ({detail.services?.length || 0})</h3>
            {detail.services?.map((s) => (
              <div key={s.service_id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{s.title}</strong>
                  <strong>${s.base_price}</strong>
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>{s.category_name} • {s.delivery_days} days delivery</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ marginBottom: 12 }}>Client Reviews ({detail.reviews?.length || 0})</h3>
            {detail.reviews?.map((r) => (
              <div key={r.review_id} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{r.project_title}</strong>
                  <span>★ {r.rating}/5</span>
                </div>
                <p style={{ fontSize: '0.86rem', color: '#334155', marginTop: 4 }}>{r.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">AI Talent & Skill Matcher</h1>
          <p className="page-subtitle">
            Filter freelancers by AI skills (powered by Stored Procedure <code>sp_retrieve_freelancers_by_skills</code>) and minimum rating.
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ marginBottom: 12 }}>
          <input
            className="form-control"
            style={{ flex: '1 1 240px' }}
            placeholder="Search freelancer name or headline..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-control"
            style={{ width: 180 }}
            value={minRating}
            onChange={(e) => {
              setMinRating(e.target.value);
              runSearch(selectedSkills, e.target.value);
            }}
          >
            <option value="">Any Rating</option>
            <option value="4.5">★ 4.5+ Rating</option>
            <option value="4.0">★ 4.0+ Rating</option>
          </select>
          <button className="btn btn-primary" onClick={() => runSearch()}><Search size={16} /> Match Talent</button>
        </div>

        <div className="chips-row">
          {skills.map((s) => {
            const active = selectedSkills.includes(s.skill_id);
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

      <div className="grid-3">
        {freelancers.map((f) => (
          <div key={f.freelancer_id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <StatusBadge status={f.availability_status} />
              <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Star size={14} fill="#f59e0b" color="#f59e0b" /> {Number(f.avg_rating || 0).toFixed(2)}
              </span>
            </div>
            <div>
              <h3 style={{ fontSize: '1.08rem' }}>{f.full_name}</h3>
              <div style={{ fontSize: '0.84rem', color: 'var(--primary)', fontWeight: 500 }}>{f.headline}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {f.country} • {f.experience_years} yrs • {f.total_completed_projects} completed
              </div>
            </div>
            {(f.matched_skills || f.skills_list) && (
              <div className="chips-row">
                {(f.matched_skills || f.skills_list).split(', ').map((sk) => (
                  <span key={sk} className="chip">{sk}</span>
                ))}
              </div>
            )}
            <div style={{ marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>${f.hourly_rate}/hr</strong>
              <Link to={`/freelancers/${f.freelancer_id}`} className="btn btn-primary btn-sm">View Profile</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
