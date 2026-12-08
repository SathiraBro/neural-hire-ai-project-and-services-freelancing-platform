const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/reviews
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let sql = `
      SELECT
        r.*,
        proj.title AS project_title,
        u1.email AS reviewer_email,
        u2.email AS reviewee_email
      FROM reviews r
      JOIN project_assignments pa ON r.assignment_id = pa.assignment_id
      JOIN projects proj ON pa.project_id = proj.project_id
      JOIN users u1 ON r.reviewer_user_id = u1.user_id
      JOIN users u2 ON r.reviewee_user_id = u2.user_id
      WHERE 1=1
    `;
    const params = [];
    if (req.user.role === 'freelancer' || req.user.role === 'client') {
      sql += ' AND (r.reviewer_user_id = ? OR r.reviewee_user_id = ?)';
      params.push(req.user.user_id, req.user.user_id);
    }
    sql += ' ORDER BY r.created_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/reviews (Client or Freelancer leaves a 1-5 rating; trigger recalculates freelancer avg_rating)
router.post('/', authenticateToken, authorizeRoles('client', 'freelancer'), async (req, res, next) => {
  try {
    const { assignment_id, rating, comment } = req.body;
    if (!assignment_id || !rating || !comment) {
      return res.status(400).json({ error: 'assignment_id, rating, and comment are required.' });
    }

    const assignRows = await query(
      `SELECT pa.*, proj.client_id, c.user_id AS client_user_id, f.user_id AS freelancer_user_id
       FROM project_assignments pa
       JOIN projects proj ON pa.project_id = proj.project_id
       JOIN clients c ON proj.client_id = c.client_id
       JOIN freelancers f ON pa.freelancer_id = f.freelancer_id
       WHERE pa.assignment_id = ?`,
      [Number(assignment_id)]
    );
    if (!assignRows[0]) return res.status(404).json({ error: 'Assignment not found.' });

    const assign = assignRows[0];
    let revieweeUserId;
    if (req.user.role === 'client') {
      if (assign.client_user_id !== req.user.user_id) {
        return res.status(403).json({ error: 'Not authorized to review this assignment.' });
      }
      revieweeUserId = assign.freelancer_user_id;
    } else {
      if (assign.freelancer_user_id !== req.user.user_id) {
        return res.status(403).json({ error: 'Not authorized to review this assignment.' });
      }
      revieweeUserId = assign.client_user_id;
    }

    const result = await query(
      `INSERT INTO reviews (assignment_id, reviewer_user_id, reviewee_user_id, reviewer_role, rating, comment)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [Number(assignment_id), req.user.user_id, revieweeUserId, req.user.role, Number(rating), comment.trim()]
    );
    const created = await query('SELECT * FROM reviews WHERE review_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'You have already submitted a review for this assignment.' });
    }
    return next(err);
  }
});

module.exports = router;
