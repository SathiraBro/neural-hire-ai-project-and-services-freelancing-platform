const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/freelancers (supports optional skillIds CSV & minRating via Stored Procedure!)
router.get('/', async (req, res, next) => {
  try {
    const { skillIds, minRating, search } = req.query;

    // When skill filters or minRating are supplied, invoke sp_retrieve_freelancers_by_skills
    if (skillIds || minRating) {
      const [procResult] = await query(
        'CALL sp_retrieve_freelancers_by_skills(?, ?)',
        [skillIds || '', Number(minRating || 0)]
      );
      let rows = procResult || [];
      if (search) {
        const term = search.toLowerCase();
        rows = rows.filter(
          (r) =>
            r.full_name.toLowerCase().includes(term) ||
            r.headline.toLowerCase().includes(term) ||
            (r.matched_skills || '').toLowerCase().includes(term)
        );
      }
      return res.json(rows);
    }

    let sql = `
      SELECT
        f.*,
        u.email,
        u.account_status,
        GROUP_CONCAT(DISTINCT sk.skill_name ORDER BY sk.skill_name SEPARATOR ', ') AS skills_list
      FROM freelancers f
      JOIN users u ON f.user_id = u.user_id
      LEFT JOIN freelancer_skills fs ON f.freelancer_id = fs.freelancer_id
      LEFT JOIN ai_skills sk ON fs.skill_id = sk.skill_id
      WHERE 1=1
    `;
    const params = [];
    if (search) {
      sql += ' AND (f.full_name LIKE ? OR f.headline LIKE ? OR sk.skill_name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    sql += ' GROUP BY f.freelancer_id ORDER BY f.avg_rating DESC, f.total_completed_projects DESC';
    const rows = await query(sql, params);
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

// GET /api/freelancers/me/profile (Current authenticated freelancer)
router.get('/me/profile', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    const profiles = await query(
      `SELECT f.*, u.email, u.account_status
       FROM freelancers f JOIN users u ON f.user_id = u.user_id
       WHERE f.user_id = ?`,
      [req.user.user_id]
    );
    if (!profiles[0]) return res.status(404).json({ error: 'Freelancer profile not found.' });

    const freelancer = profiles[0];
    const skills = await query(
      `SELECT fs.*, sk.skill_name, cat.category_name
       FROM freelancer_skills fs
       JOIN ai_skills sk ON fs.skill_id = sk.skill_id
       JOIN ai_categories cat ON sk.category_id = cat.category_id
       WHERE fs.freelancer_id = ?`,
      [freelancer.freelancer_id]
    );
    return res.json({ ...freelancer, skills });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/freelancers/me/profile
router.put('/me/profile', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    const { full_name, headline, bio, hourly_rate, experience_years, country, portfolio_url, availability_status } = req.body;
    await query(
      `UPDATE freelancers
       SET full_name = ?, headline = ?, bio = ?, hourly_rate = ?,
           experience_years = ?, country = ?, portfolio_url = ?, availability_status = ?
       WHERE user_id = ?`,
      [
        full_name,
        headline,
        bio || '',
        Number(hourly_rate),
        Number(experience_years || 0),
        country,
        portfolio_url || null,
        availability_status || 'available',
        req.user.user_id
      ]
    );
    const updated = await query('SELECT * FROM freelancers WHERE user_id = ?', [req.user.user_id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

// POST /api/freelancers/me/skills
router.post('/me/skills', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    const { skill_id, proficiency_level, years_experience } = req.body;
    if (!skill_id) return res.status(400).json({ error: 'skill_id is required.' });

    await query(
      `INSERT INTO freelancer_skills (freelancer_id, skill_id, proficiency_level, years_experience)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE proficiency_level = VALUES(proficiency_level), years_experience = VALUES(years_experience)`,
      [req.user.freelancer_id, Number(skill_id), proficiency_level || 'intermediate', Number(years_experience || 1)]
    );

    const skills = await query(
      `SELECT fs.*, sk.skill_name, cat.category_name
       FROM freelancer_skills fs
       JOIN ai_skills sk ON fs.skill_id = sk.skill_id
       JOIN ai_categories cat ON sk.category_id = cat.category_id
       WHERE fs.freelancer_id = ?`,
      [req.user.freelancer_id]
    );
    return res.status(201).json(skills);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/freelancers/me/skills/:skillId
router.delete('/me/skills/:skillId', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    await query(
      'DELETE FROM freelancer_skills WHERE freelancer_id = ? AND skill_id = ?',
      [req.user.freelancer_id, Number(req.params.skillId)]
    );
    return res.json({ message: 'Skill removed from profile.' });
  } catch (err) {
    return next(err);
  }
});

// GET /api/freelancers/:id (Full profile with skills, services, reviews, and summary view)
router.get('/:id', async (req, res, next) => {
  try {
    const rows = await query(
      `SELECT f.*, u.email, u.account_status, v.total_net_earnings, v.active_assignments
       FROM freelancers f
       JOIN users u ON f.user_id = u.user_id
       LEFT JOIN vw_freelancer_project_summary v ON f.freelancer_id = v.freelancer_id
       WHERE f.freelancer_id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Freelancer not found.' });

    const freelancer = rows[0];
    const [skills, services, reviews] = await Promise.all([
      query(
        `SELECT fs.*, sk.skill_name, cat.category_name
         FROM freelancer_skills fs
         JOIN ai_skills sk ON fs.skill_id = sk.skill_id
         JOIN ai_categories cat ON sk.category_id = cat.category_id
         WHERE fs.freelancer_id = ?`,
        [freelancer.freelancer_id]
      ),
      query(
        `SELECT s.*, c.category_name
         FROM ai_services s
         JOIN ai_categories c ON s.category_id = c.category_id
         WHERE s.freelancer_id = ? AND s.is_active = 1`,
        [freelancer.freelancer_id]
      ),
      query(
        `SELECT r.*, proj.title AS project_title
         FROM reviews r
         JOIN project_assignments pa ON r.assignment_id = pa.assignment_id
         JOIN projects proj ON pa.project_id = proj.project_id
         WHERE r.reviewee_user_id = ?
         ORDER BY r.created_at DESC`,
        [freelancer.user_id]
      )
    ]);

    return res.json({ ...freelancer, skills, services, reviews });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
