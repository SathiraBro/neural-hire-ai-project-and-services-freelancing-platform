import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';

export default function PaymentsPage() {
  const { user } = useAuth();
  const [data, setData] = useState({ payments: [], summaries: [] });
  const [showPayModal, setShowPayModal] = useState(false);
  const [form, setForm] = useState({ assignment_id: '', amount: '', payment_method: 'escrow' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function load() {
    apiRequest('/payments').then(setData).catch((err) => setError(err.message));
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePayment(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiRequest('/payments', {
        method: 'POST',
        body: JSON.stringify({
          assignment_id: Number(form.assignment_id),
          amount: Number(form.amount),
          payment_method: form.payment_method,
          payment_status: 'completed'
        })
      });
      setShowPayModal(false);
      setMessage('Payment recorded! Trigger trg_before_payment_insert automatically calculated the 10% platform fee & net payout.');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const payableSummaries = data.summaries.filter((s) => Number(s.outstanding_balance) > 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Payments & Balances</h1>
          <p className="page-subtitle">
            Powered by <code>vw_project_payment_summary</code>, <code>fn_calculate_platform_fee</code>, and <code>fn_get_project_outstanding_balance</code>.
          </p>
        </div>
        {(user?.role === 'client' || user?.role === 'admin') && payableSummaries.length > 0 && (
          <button
            className="btn btn-primary"
            onClick={() => {
              const first = payableSummaries[0];
              setForm({ assignment_id: String(first.assignment_id), amount: String(first.outstanding_balance), payment_method: 'escrow' });
              setShowPayModal(true);
            }}
          >
            <Plus size={16} /> Record Payment
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 style={{ marginBottom: 12 }}>Assignment Balance Summary (View + UDF)</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Freelancer</th>
                <th>Agreed</th>
                <th>Paid</th>
                <th>Outstanding Balance</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.summaries.map((s) => (
                <tr key={s.assignment_id}>
                  <td><strong>{s.project_title}</strong></td>
                  <td>{s.client_organization}</td>
                  <td>{s.freelancer_name}</td>
                  <td>${s.agreed_amount}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 600 }}>${s.total_paid}</td>
                  <td style={{ color: Number(s.outstanding_balance) > 0 ? 'var(--warning)' : 'var(--text-muted)', fontWeight: 700 }}>
                    ${s.outstanding_balance}
                  </td>
                  <td><StatusBadge status={s.assignment_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 12 }}>Payment Transactions Ledger</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Txn Ref</th>
                <th>Project</th>
                <th>Method</th>
                <th>Gross Amount</th>
                <th>10% Fee</th>
                <th>Net Payout</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.payment_id}>
                  <td><code>{p.transaction_ref}</code></td>
                  <td>{p.project_title}</td>
                  <td style={{ textTransform: 'capitalize' }}>{p.payment_method.replace('_', ' ')}</td>
                  <td><strong>${p.amount}</strong></td>
                  <td>${p.platform_fee}</td>
                  <td style={{ color: 'var(--success)', fontWeight: 600 }}>${p.net_payout}</td>
                  <td><StatusBadge status={p.payment_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showPayModal && (
        <Modal title="Make Project Payment" onClose={() => setShowPayModal(false)}>
          <form onSubmit={handlePayment}>
            <div className="form-group">
              <label className="form-label">Select Project Assignment</label>
              <select
                className="form-control"
                value={form.assignment_id}
                onChange={(e) => {
                  const sel = payableSummaries.find((x) => String(x.assignment_id) === e.target.value);
                  setForm({ ...form, assignment_id: e.target.value, amount: sel ? String(sel.outstanding_balance) : '' });
                }}
              >
                {payableSummaries.map((s) => (
                  <option key={s.assignment_id} value={s.assignment_id}>
                    {s.project_title} (Balance: ${s.outstanding_balance})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Amount ($ USD)</label>
              <input type="number" step="0.01" min="1" className="form-control" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-control" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
                <option value="escrow">Platform Escrow</option>
                <option value="card">Credit / Debit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="paypal">PayPal</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Confirm Payment</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
