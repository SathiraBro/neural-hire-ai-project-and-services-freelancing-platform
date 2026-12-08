const express = require('express');
const { query } = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// GET /api/assignments (Role-filtered active & completed project assignments)
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let sql = `
      SELECT
        pa.*,
        proj.title AS project_title,
        proj.project_status,
        proj.client_id,
        c.organization_name,
        c.user_id AS client_user_id,
        f.full_name AS freelancer_name,
        f.user_id AS freelancer_user_id,
        cat.category_name,
        vps.total_paid,
        vps.outstanding_balance
      FROM project_assignments pa
      JOIN projects proj ON pa.project_id = proj.project_id
      JOIN clients c ON proj.client_id = c.client_id
      JOIN freelancers f ON pa.freelancer_id = f.freelancer_id
      JOIN ai_categories cat ON proj.category_id = cat.category_id
      LEFT JOIN vw_project_payment_summary vps ON pa.assignment_id = vps.assignment_id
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

    sql += ' ORDER BY pa.assigned_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// PUT /api/assignments/:id (Update progress or mark submitted/completed -> triggers!)
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const { progress_percent, assignment_status } = req.body;
    const rows = await query(
      `SELECT pa.*, proj.client_id
       FROM project_assignments pa JOIN projects proj ON pa.project_id = proj.project_id
       WHERE pa.assignment_id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Assignment not found.' });

    const assign = rows[0];
    if (req.user.role === 'freelancer' && assign.freelancer_id !== req.user.freelancer_id) {
      return res.status(403).json({ error: 'Not authorized to update this assignment.' });
    }
    if (req.user.role === 'client' && assign.client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'Not authorized to update this assignment.' });
    }

    const nextProgress = progress_percent !== undefined ? Number(progress_percent) : assign.progress_percent;
    const nextStatus = assignment_status || assign.assignment_status;

    await query(
      'UPDATE project_assignments SET progress_percent = ?, assignment_status = ? WHERE assignment_id = ?',
      [nextProgress, nextStatus, req.params.id]
    );

    const updated = await query('SELECT * FROM project_assignments WHERE assignment_id = ?', [req.params.id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
