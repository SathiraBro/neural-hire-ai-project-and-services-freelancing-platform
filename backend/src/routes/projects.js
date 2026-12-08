const express = require('express');
const { pool, query } = require('../config/db');
const { authenticateToken, optionalAuth, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/projects
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { category_id, status, client_id, search } = req.query;
    let sql = `
      SELECT
        p.*,
        cat.category_name,
        c.organization_name,
        c.contact_name,
        c.country AS client_country,
        c.verified_status,
        COUNT(DISTINCT pr.proposal_id) AS proposal_count,
        GROUP_CONCAT(DISTINCT sk.skill_name ORDER BY sk.skill_name SEPARATOR ', ') AS required_skills
      FROM projects p
      JOIN ai_categories cat ON p.category_id = cat.category_id
      JOIN clients c ON p.client_id = c.client_id
      LEFT JOIN proposals pr ON p.project_id = pr.project_id
      LEFT JOIN project_required_skills prs ON p.project_id = prs.project_id
      LEFT JOIN ai_skills sk ON prs.skill_id = sk.skill_id
      WHERE 1=1
    `;
    const params = [];

    if (category_id) {
      sql += ' AND p.category_id = ?';
      params.push(Number(category_id));
    }
    if (status) {
      sql += ' AND p.project_status = ?';
      params.push(status);
    }
    if (client_id) {
      sql += ' AND p.client_id = ?';
      params.push(Number(client_id));
    }
    if (search) {
      sql += ' AND (p.title LIKE ? OR p.description LIKE ? OR c.organization_name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' GROUP BY p.project_id ORDER BY p.created_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:id (Detailed project view: skills, requirements, proposals, assignment, payments, reviews)
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const projectRows = await query(
      `SELECT p.*, cat.category_name, c.organization_name, c.contact_name, c.client_type,
              c.industry, c.country AS client_country, c.verified_status, c.user_id AS client_user_id
       FROM projects p
       JOIN ai_categories cat ON p.category_id = cat.category_id
       JOIN clients c ON p.client_id = c.client_id
       WHERE p.project_id = ?`,
      [req.params.id]
    );
    if (!projectRows[0]) return res.status(404).json({ error: 'Project not found.' });
    const project = projectRows[0];

    const [requiredSkills, requirements, assignmentRows] = await Promise.all([
      query(
        `SELECT prs.*, sk.skill_name, cat.category_name
         FROM project_required_skills prs
         JOIN ai_skills sk ON prs.skill_id = sk.skill_id
         JOIN ai_categories cat ON sk.category_id = cat.category_id
         WHERE prs.project_id = ?`,
        [project.project_id]
      ),
      query('SELECT * FROM project_requirements WHERE project_id = ? ORDER BY requirement_id ASC', [project.project_id]),
      query(
        `SELECT pa.*, f.full_name AS freelancer_name, f.headline AS freelancer_headline,
                f.user_id AS freelancer_user_id, fn_get_project_outstanding_balance(pa.assignment_id) AS outstanding_balance
         FROM project_assignments pa
         JOIN freelancers f ON pa.freelancer_id = f.freelancer_id
         WHERE pa.project_id = ?`,
        [project.project_id]
      )
    ]);

    let proposals = [];
    if (req.user) {
      if (req.user.role === 'admin' || req.user.role === 'manager' || req.user.client_id === project.client_id) {
        proposals = await query(
          `SELECT pr.*, f.full_name AS freelancer_name, f.headline, f.avg_rating,
                  f.total_completed_projects, f.hourly_rate
           FROM proposals pr
           JOIN freelancers f ON pr.freelancer_id = f.freelancer_id
           WHERE pr.project_id = ?
           ORDER BY pr.submitted_at DESC`,
          [project.project_id]
        );
      } else if (req.user.role === 'freelancer') {
        proposals = await query(
          `SELECT pr.*, f.full_name AS freelancer_name
           FROM proposals pr
           JOIN freelancers f ON pr.freelancer_id = f.freelancer_id
           WHERE pr.project_id = ? AND pr.freelancer_id = ?`,
          [project.project_id, req.user.freelancer_id]
        );
      }
    }

    let payments = [];
    let reviews = [];
    let disputes = [];
    const assignment = assignmentRows[0] || null;

    if (assignment) {
      [payments, reviews, disputes] = await Promise.all([
        query('SELECT * FROM payments WHERE assignment_id = ? ORDER BY created_at DESC', [assignment.assignment_id]),
        query(
          `SELECT r.*, u.email AS reviewer_email
           FROM reviews r JOIN users u ON r.reviewer_user_id = u.user_id
           WHERE r.assignment_id = ?`,
          [assignment.assignment_id]
        ),
        query(
          `SELECT d.*, u.email AS raised_by_email
           FROM disputes d JOIN users u ON d.raised_by_user_id = u.user_id
           WHERE d.assignment_id = ?`,
          [assignment.assignment_id]
        )
      ]);
    }

    return res.json({
      ...project,
      required_skills: requiredSkills,
      requirements,
      proposals,
      assignment,
      payments,
      reviews,
      disputes
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/projects (Client registers a new project via sp_register_project + adds skills & requirements)
router.post('/', authenticateToken, authorizeRoles('client'), async (req, res, next) => {
  const {
    category_id,
    title,
    description,
    budget_min,
    budget_max,
    deadline_date,
    required_skills = [],
    requirements = []
  } = req.body;

  if (!category_id || !title || !description || !budget_min || !budget_max || !deadline_date) {
    return res.status(400).json({ error: 'All project core fields are required.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      'CALL sp_register_project(?, ?, ?, ?, ?, ?, ?, @new_project_id)',
      [
        req.user.client_id,
        Number(category_id),
        title.trim(),
        description.trim(),
        Number(budget_min),
        Number(budget_max),
        deadline_date
      ]
    );
    const [[{ projectId }]] = await conn.query('SELECT @new_project_id AS projectId');

    for (const sk of required_skills) {
      if (sk.skill_id) {
        await conn.query(
          'INSERT INTO project_required_skills (project_id, skill_id, required_level) VALUES (?, ?, ?)',
          [projectId, Number(sk.skill_id), sk.required_level || 'intermediate']
        );
      }
    }

    for (const reqItem of requirements) {
      if (reqItem.requirement_title) {
        await conn.query(
          `INSERT INTO project_requirements (project_id, requirement_title, requirement_detail, priority)
           VALUES (?, ?, ?, ?)`,
          [
            projectId,
            reqItem.requirement_title.trim(),
            (reqItem.requirement_detail || reqItem.requirement_title).trim(),
            reqItem.priority || 'medium'
          ]
        );
      }
    }

    await conn.commit();
    const created = await query('SELECT * FROM projects WHERE project_id = ?', [projectId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
});

// PATCH /api/projects/:id/status (Client owner or Admin can cancel/reopen)
router.patch('/:id/status', authenticateToken, authorizeRoles('client', 'admin'), async (req, res, next) => {
  try {
    const { project_status } = req.body;
    const rows = await query('SELECT * FROM projects WHERE project_id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Project not found.' });
    if (req.user.role === 'client' && rows[0].client_id !== req.user.client_id) {
      return res.status(403).json({ error: 'You can only manage your own projects.' });
    }
    await query('UPDATE projects SET project_status = ? WHERE project_id = ?', [project_status, req.params.id]);
    const updated = await query('SELECT * FROM projects WHERE project_id = ?', [req.params.id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/projects/requirements/:reqId/toggle (Toggle requirement met status)
router.patch('/requirements/:reqId/toggle', authenticateToken, async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM project_requirements WHERE requirement_id = ?', [req.params.reqId]);
    if (!rows[0]) return res.status(404).json({ error: 'Requirement not found.' });
    const nextVal = rows[0].is_met ? 0 : 1;
    await query('UPDATE project_requirements SET is_met = ? WHERE requirement_id = ?', [nextVal, req.params.reqId]);
    const updated = await query('SELECT * FROM project_requirements WHERE requirement_id = ?', [req.params.reqId]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
