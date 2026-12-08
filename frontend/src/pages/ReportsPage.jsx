import React, { useEffect, useState } from 'react';
import { BarChart3, DollarSign, FolderKanban, Users, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../api/client';
import StatCard from '../components/StatCard';

export default function ReportsPage() {
  const [overview, setOverview] = useState(null);
  const [revenueRows, setRevenueRows] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: '2026-01-01', endDate: '2027-12-31' });
  const [error, setError] = useState('');

  function loadRevenue(start = dateRange.startDate, end = dateRange.endDate) {
    apiRequest(`/reports/revenue?startDate=${start}&endDate=${end}`)
      .then(setRevenueRows)
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    apiRequest('/reports/overview').then(setOverview).catch((err) => setError(err.message));
    loadRevenue();
  }, []);

  if (!overview) return <div className="card">Loading analytical reports...</div>;

  const { kpis, categoryReport, freelancerSummary, clientSummary } = overview;
  const maxCatRevenue = Math.max(...categoryReport.map((c) => Number(c.total_revenue || 0)), 1);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Manager Analytics & BI Reports</h1>
          <p className="page-subtitle">
            Live SQL Views (<code>vw_ai_category_report</code>, <code>vw_freelancer_project_summary</code>, <code>vw_client_project_summary</code>) &amp; Stored Procedure (<code>sp_generate_revenue_report</code>).
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid-4">
        <StatCard label="Gross Platform Volume" value={`$${Number(kpis.gross_revenue).toLocaleString()}`} icon={DollarSign} subtitle={`Fees earned: $${Number(kpis.total_platform_fees).toLocaleString()}`} />
        <StatCard label="Total Projects" value={kpis.total_projects} icon={FolderKanban} subtitle={`${kpis.active_projects} active / ${kpis.completed_projects} done`} />
        <StatCard label="Freelancers & Clients" value={`${kpis.total_freelancers} / ${kpis.total_clients}`} icon={Users} subtitle="Active ecosystem roles" />
        <StatCard label="Open Disputes" value={kpis.open_disputes} icon={AlertTriangle} subtitle="Requires admin resolution" />
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header">
            <h3>Revenue by AI Category (vw_ai_category_report)</h3>
            <BarChart3 size={18} color="var(--primary)" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {categoryReport.map((c) => {
              const pct = Math.round((Number(c.total_revenue) / maxCatRevenue) * 100);
              return (
                <div key={c.category_id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                    <strong>{c.category_name}</strong>
                    <span>${Number(c.total_revenue).toLocaleString()} ({c.project_count} projects)</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${Math.max(pct, 3)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Monthly Revenue Trend (sp_generate_revenue_report)</h3>
          </div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
            <input type="date" className="form-control" value={dateRange.startDate} onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })} />
            <input type="date" className="form-control" value={dateRange.endDate} onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })} />
            <button className="btn btn-primary btn-sm" onClick={() => loadRevenue()}>Run SP</button>
          </div>
          <div className="table-wrap" style={{ maxHeight: 300 }}>
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Category</th>
                  <th>Gross</th>
                  <th>Fee (10%)</th>
                </tr>
              </thead>
              <tbody>
                {revenueRows.map((r, i) => (
                  <tr key={i}>
                    <td>{r.billing_month}</td>
                    <td>{r.category_name}</td>
                    <td><strong>${r.gross_volume}</strong></td>
                    <td style={{ color: 'var(--success)' }}>${r.platform_revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Freelancer Earnings Summary (View)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Freelancer</th>
                  <th>Skills</th>
                  <th>Completed</th>
                  <th>Rating</th>
                  <th>Net Earnings</th>
                </tr>
              </thead>
              <tbody>
                {freelancerSummary.map((f) => (
                  <tr key={f.freelancer_id}>
                    <td><strong>{f.full_name}</strong></td>
                    <td>{f.total_skills}</td>
                    <td>{f.total_completed_projects}</td>
                    <td>★ {Number(f.avg_rating).toFixed(2)}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 700 }}>${f.total_net_earnings}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 12 }}>Client Spending Summary (View)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Type</th>
                  <th>Projects</th>
                  <th>Completed</th>
                  <th>Total Spent</th>
                </tr>
              </thead>
              <tbody>
                {clientSummary.map((c) => (
                  <tr key={c.client_id}>
                    <td><strong>{c.organization_name}</strong></td>
                    <td style={{ textTransform: 'capitalize' }}>{c.client_type}</td>
                    <td>{c.total_projects}</td>
                    <td>{c.completed_projects}</td>
                    <td style={{ fontWeight: 700 }}>${c.total_spent}</td>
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
