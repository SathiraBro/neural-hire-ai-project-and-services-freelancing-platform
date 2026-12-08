const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/clients
router.get('/', async (_req, res, next) => {
  try {
    const rows = await query('SELECT * FROM vw_client_project_summary ORDER BY total_projects DESC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/clients/me/profile
router.get('/me/profile', authenticateToken, authorizeRoles('client'), async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT c.*, u.email, u.account_status
       FROM clients c JOIN users u ON c.user_id = u.user_id
       WHERE c.user_id = ?`,
      [req.user.user_id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Client profile not found.' });
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/clients/me/profile
router.put('/me/profile', authenticateToken, authorizeRoles('client'), async (req, res, next) => {
  try {
    const { contact_name, organization_name, client_type, industry, country, website_url } = req.body;
    await query(
      `UPDATE clients
       SET contact_name = ?, organization_name = ?, client_type = ?, industry = ?, country = ?, website_url = ?
       WHERE user_id = ?`,
      [contact_name, organization_name, client_type || 'startup', industry, country, website_url || null, req.user.user_id]
    );
    const updated = await query('SELECT * FROM clients WHERE user_id = ?', [req.user.user_id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
