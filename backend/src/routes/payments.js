const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/payments (Role-scoped payment transactions + summary balances from vw_project_payment_summary)
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let sql = `
      SELECT
        pay.*,
        proj.project_id,
        proj.title AS project_title,
        c.organization_name AS client_organization,
        f.full_name AS freelancer_name
      FROM payments pay
      JOIN project_assignments pa ON pay.assignment_id = pa.assignment_id
      JOIN projects proj ON pa.project_id = proj.project_id
      JOIN clients c ON pay.payer_client_id = c.client_id
      JOIN freelancers f ON pay.payee_freelancer_id = f.freelancer_id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'freelancer') {
      sql += ' AND pay.payee_freelancer_id = ?';
      params.push(req.user.freelancer_id);
    } else if (req.user.role === 'client') {
      sql += ' AND pay.payer_client_id = ?';
      params.push(req.user.client_id);
    }

    sql += ' ORDER BY pay.created_at DESC';
    const payments = await query(sql, params);

    let summarySql = 'SELECT * FROM vw_project_payment_summary WHERE 1=1';
    const summaryParams = [];
    if (req.user.role === 'freelancer') {
      summarySql += ' AND freelancer_id = ?';
      summaryParams.push(req.user.freelancer_id);
    } else if (req.user.role === 'client') {
      summarySql += ' AND client_id = ?';
      summaryParams.push(req.user.client_id);
    }
    const summaries = await query(summarySql, summaryParams);

    res.json({ payments, summaries });
  } catch (err) {
    next(err);
  }
});

// POST /api/payments (Client makes a payment; trg_before_payment_insert computes fee & net payout)
router.post('/', authenticateToken, authorizeRoles('client', 'admin'), async (req, res, next) => {
  try {
    const { assignment_id, amount, payment_method, payment_status } = req.body;
    if (!assignment_id || !amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Valid assignment_id and positive amount are required.' });
    }

    const assignRows = await query(
      `SELECT pa.*, proj.client_id
       FROM project_assignments pa
       JOIN projects proj ON pa.project_id = proj.project_id
       WHERE pa.assignment_id = ?`,
      [Number(assignment_id)]
    );
    if (!assignRows[0]) return res.status(404).json({ error: 'Project assignment not found.' });

    const assign = assignRows[0];
    if (req.user.role === 'client' && assign.client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'You can only pay for your own projects.' });
    }

    const txnRef = `TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const result = await query(
      `INSERT INTO payments
        (assignment_id, payer_client_id, payee_freelancer_id, amount, payment_method, payment_status, transaction_ref)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(assignment_id),
        assign.client_id,
        assign.freelancer_id,
        Number(amount),
        payment_method || 'escrow',
        payment_status || 'completed',
        txnRef
      ]
    );

    const created = await query('SELECT * FROM payments WHERE payment_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/payments/:id/status (Admin updates payment status)
router.patch('/:id/status', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { payment_status } = req.body;
    await query(
      `UPDATE payments
       SET payment_status = ?, paid_at = CASE WHEN ? = 'completed' AND paid_at IS NULL THEN NOW() ELSE paid_at END
       WHERE payment_id = ?`,
      [payment_status, payment_status, req.params.id]
    );
    const updated = await query('SELECT * FROM payments WHERE payment_id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
