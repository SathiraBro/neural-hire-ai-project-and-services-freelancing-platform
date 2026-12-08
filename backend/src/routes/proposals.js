const express = require('express');
const { pool, query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/proposals (Role-scoped list)
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let sql = `
      SELECT
        pr.*,
        proj.title AS project_title,
        proj.project_status,
        proj.budget_min,
        proj.budget_max,
        proj.deadline_date,
        c.organization_name,
        f.full_name AS freelancer_name,
        f.avg_rating,
        f.headline AS freelancer_headline
      FROM proposals pr
      JOIN projects proj ON pr.project_id = proj.project_id
      JOIN clients c ON proj.client_id = c.client_id
      JOIN freelancers f ON pr.freelancer_id = f.freelancer_id
      WHERE 1=1
    `;
    const params = [];

    if (req.user.role === 'freelancer') {
      sql += ' AND pr.freelancer_id = ?';
      params.push(req.user.freelancer_id);
    } else if (req.user.role === 'client') {
      sql += ' AND proj.client_id = ?';
      params.push(req.user.client_id);
    }

    sql += ' ORDER BY pr.submitted_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/proposals (Freelancer submits a proposal for an open project)
router.post('/', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    const { project_id, cover_letter, proposed_amount, estimated_days } = req.body;
    if (!project_id || !cover_letter || !proposed_amount || !estimated_days) {
      return res.status(400).json({ error: 'All proposal fields are required.' });
    }

    const projects = await query('SELECT * FROM projects WHERE project_id = ?', [Number(project_id)]);
    if (!projects[0]) return res.status(404).json({ error: 'Project not found.' });
    if (projects[0].project_status !== 'open') {
      return res.status(400).json({ error: 'Proposals can only be submitted for open projects.' });
    }

    const result = await query(
      `INSERT INTO proposals (project_id, freelancer_id, cover_letter, proposed_amount, estimated_days)
       VALUES (?, ?, ?, ?, ?)`,
      [Number(project_id), req.user.freelancer_id, cover_letter.trim(), Number(proposed_amount), Number(estimated_days)]
    );
    const created = await query('SELECT * FROM proposals WHERE proposal_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'You have already submitted a proposal for this project.' });
    }
    return next(err);
  }
});

// PATCH /api/proposals/:id/status (Shortlist/Reject by client, Withdraw by freelancer)
router.patch('/:id/status', authenticateToken, async (req, res, next) => {
  try {
    const { proposal_status } = req.body;
    const rows = await query(
      `SELECT pr.*, proj.client_id
       FROM proposals pr JOIN projects proj ON pr.project_id = proj.project_id
       WHERE pr.proposal_id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Proposal not found.' });

    const proposal = rows[0];
    if (req.user.role === 'freelancer') {
      if (proposal.freelancer_id !== req.user.freelancer_id || proposal_status !== 'withdrawn') {
        return res.status(403).json({ error: 'Freelancers can only withdraw their own proposals.' });
      }
    } else if (req.user.role === 'client') {
      if (proposal.client_id !== req.user.client_id || !['shortlisted', 'rejected'].includes(proposal_status)) {
        return res.status(403).json({ error: 'Clients can only shortlist or reject proposals on their projects.' });
      }
    }

    await query('UPDATE proposals SET proposal_status = ? WHERE proposal_id = ?', [proposal_status, req.params.id]);
    const updated = await query('SELECT * FROM proposals WHERE proposal_id = ?', [req.params.id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

// POST /api/proposals/:id/accept (Client accepts proposal via Stored Procedure sp_assign_freelancer_to_project!)
router.post('/:id/accept', authenticateToken, authorizeRoles('client', 'admin'), async (req, res, next) => {
  const { due_date } = req.body;
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `SELECT pr.*, proj.client_id, proj.deadline_date
       FROM proposals pr JOIN projects proj ON pr.project_id = proj.project_id
       WHERE pr.proposal_id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Proposal not found.' });

    if (req.user.role === 'client' && rows[0].client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'You can only accept proposals on your own projects.' });
    }

    const effectiveDueDate = due_date || rows[0].deadline_date;
    await conn.query(
      'CALL sp_assign_freelancer_to_project(?, ?, @new_assignment_id)',
      [Number(req.params.id), effectiveDueDate]
    );
    const [[{ assignmentId }]] = await conn.query('SELECT @new_assignment_id AS assignmentId');
    const [assignmentRows] = await conn.query('SELECT * FROM project_assignments WHERE assignment_id = ?', [assignmentId]);
    return res.status(201).json(assignmentRows[0]);
  } catch (err) {
    return next(err);
  } finally {
    conn.release();
  }
});

module.exports = router;
