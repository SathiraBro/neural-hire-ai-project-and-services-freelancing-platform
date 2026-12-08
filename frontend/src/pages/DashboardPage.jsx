import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderKanban, Users, Cpu, DollarSign, ArrowRight, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

export default function DashboardPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [freelancers, setFreelancers] = useState([]);
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      apiRequest('/projects'),
      apiRequest('/freelancers'),
      user ? apiRequest('/reports/overview').catch(() => null) : Promise.resolve(null)
    ])
      .then(([projData, freeData, repData]) => {
        setProjects(projData);
        setFreelancers(freeData);
        setOverview(repData);
      })
      .catch((err) => setError(err.message));
  }, [user]);

  const openCount = projects.filter((p) => p.project_status === 'open').length;
  const completedCount = projects.filter((p) => p.project_status === 'completed').length;
  const grossRevenue = overview?.kpis?.gross_revenue ?? 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {user ? `Welcome back, ${user.display_name}` : 'AI Projects & Services Marketplace'}
          </h1>
          <p className="page-subtitle">
            Connect AI organizations with specialized Machine Learning, Deep Learning, NLP, Computer Vision, and GenAI talent.
          </p>
        </div>
        {!user ? (
          <Link to="/login" className="btn btn-primary">
            Sign In / Demo Accounts <ArrowRight size={16} />
          </Link>
        ) : user.role === 'client' ? (
          <Link to="/projects" className="btn btn-primary">
            Post New AI Project <ArrowRight size={16} />
          </Link>
        ) : null}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-4">
        <StatCard label="Total AI Projects" value={projects.length} icon={FolderKanban} subtitle={`${openCount} open for proposals`} />
        <StatCard label="Verified AI Freelancers" value={freelancers.length} icon={Users} subtitle="Across 10 AI domains" />
        <StatCard label="Completed Projects" value={completedCount} icon={CheckCircle2} subtitle="Verified deliverables" />
        <StatCard
          label={user ? 'Platform Volume' : 'Active Services'}
          value={user ? `$${Number(grossRevenue).toLocaleString()}` : overview?.kpis?.active_services || '14+'}
          icon={user ? DollarSign : Cpu}
          subtitle={user ? 'Completed escrow & payouts' : 'Packaged AI offerings'}
        />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Latest AI Projects</h3>
            <Link to="/projects" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Domain</th>
                  <th>Budget</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {projects.slice(0, 6).map((p) => (
                  <tr key={p.project_id}>
                    <td>
                      <Link to={`/projects/${p.project_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {p.title}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{p.organization_name}</div>
                    </td>
                    <td><span className="chip">{p.category_name}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>${p.budget_min}–${p.budget_max}</td>
                    <td><StatusBadge status={p.project_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Top Rated AI Specialists</h3>
            <Link to="/freelancers" className="btn btn-secondary btn-sm">Skill Matcher</Link>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Freelancer</th>
                  <th>Rate</th>
                  <th>Rating</th>
                  <th>Availability</th>
                </tr>
              </thead>
              <tbody>
                {freelancers.slice(0, 6).map((f) => (
                  <tr key={f.freelancer_id}>
                    <td>
                      <Link to={`/freelancers/${f.freelancer_id}`} style={{ fontWeight: 600, color: 'var(--primary)' }}>
                        {f.full_name}
                      </Link>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{f.headline}</div>
                    </td>
                    <td>${f.hourly_rate}/hr</td>
                    <td style={{ fontWeight: 700 }}>★ {Number(f.avg_rating || 0).toFixed(2)}</td>
                    <td><StatusBadge status={f.availability_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
