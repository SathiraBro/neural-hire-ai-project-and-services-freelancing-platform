const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/disputes
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let sql = `
      SELECT
        d.*,
        proj.project_id,
        proj.title AS project_title,
        u.email AS raised_by_email,
        u.role AS raised_by_role,
        adm.email AS admin_email
      FROM disputes d
      JOIN project_assignments pa ON d.assignment_id = pa.assignment_id
      JOIN projects proj ON pa.project_id = proj.project_id
      JOIN users u ON d.raised_by_user_id = u.user_id
      LEFT JOIN users adm ON d.handled_by_admin_id = adm.user_id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'freelancer') {
      sql += ' AND pa.freelancer_id = ?';
      params.push(req.user.freelancer_id);
    } else if (req.user.role === 'client') {
      sql += ' AND proj.client_id = ?';
      params.push(req.user.client_id);
    }

    sql += ' ORDER BY d.created_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/disputes (Client or Freelancer files a complaint/dispute)
router.post('/', authenticateToken, authorizeRoles('client', 'freelancer'), async (req, res, next) => {
  try {
    const { assignment_id, subject, description } = req.body;
    if (!assignment_id || !subject || !description) {
      return res.status(400).json({ error: 'assignment_id, subject, and description are required.' });
    }

    const result = await query(
      `INSERT INTO disputes (assignment_id, raised_by_user_id, subject, description)
       VALUES (?, ?, ?, ?)`,
      [Number(assignment_id), req.user.user_id, subject.trim(), description.trim()]
    );
    const created = await query('SELECT * FROM disputes WHERE dispute_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/disputes/:id (Admin handles/resolves a dispute)
router.put('/:id', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { dispute_status, resolution_notes } = req.body;
    const isResolved = ['resolved', 'closed'].includes(dispute_status);

    await query(
      `UPDATE disputes
       SET dispute_status = ?,
           resolution_notes = ?,
           handled_by_admin_id = ?,
           resolved_at = ${isResolved ? 'COALESCE(resolved_at, NOW())' : 'NULL'}
       WHERE dispute_id = ?`,
      [dispute_status, resolution_notes || null, req.user.user_id, req.params.id]
    );
    const updated = await query('SELECT * FROM disputes WHERE dispute_id = ?', [req.params.id]);
    res.json(updated[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
