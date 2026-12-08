const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/admin/users (Admin lists all platform accounts with profile names)
router.get('/users', authenticateToken, authorizeRoles('admin', 'manager'), async (_req, res, next) => {
  try {
    const rows = await query(`
      SELECT
        u.user_id,
        u.email,
        u.role,
        u.account_status,
        u.created_at,
        f.freelancer_id,
        f.full_name AS freelancer_name,
        f.avg_rating,
        c.client_id,
        c.organization_name,
        c.verified_status
      FROM users u
      LEFT JOIN freelancers f ON u.user_id = f.user_id
      LEFT JOIN clients c ON u.user_id = c.user_id
      ORDER BY u.user_id ASC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/users/:id/status (Admin activates or suspends an account)
router.patch('/users/:id/status', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { account_status } = req.body;
    if (!['active', 'suspended', 'pending'].includes(account_status)) {
      return res.status(400).json({ error: 'Invalid account_status.' });
    }
    await query('UPDATE users SET account_status = ? WHERE user_id = ?', [account_status, req.params.id]);
    const updated = await query('SELECT user_id, email, role, account_status FROM users WHERE user_id = ?', [req.params.id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/admin/clients/:clientId/verify (Admin verifies/unverifies a client organization)
router.patch('/clients/:clientId/verify', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { verified_status } = req.body;
    await query('UPDATE clients SET verified_status = ? WHERE client_id = ?', [verified_status ? 1 : 0, req.params.clientId]);
    const updated = await query('SELECT * FROM clients WHERE client_id = ?', [req.params.clientId]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
