const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/skills/categories
router.get('/categories', async (_req, res, next) => {
  try {
    const rows = await query('SELECT * FROM ai_categories ORDER BY category_name ASC');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/skills/categories (Admin only)
router.post('/categories', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { category_name, description } = req.body;
    if (!category_name || !description) {
      return res.status(400).json({ error: 'category_name and description are required.' });
    }
    const result = await query(
      'INSERT INTO ai_categories (category_name, description) VALUES (?, ?)',
      [category_name.trim(), description.trim()]
    );
    const created = await query('SELECT * FROM ai_categories WHERE category_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/skills/categories/:id (Admin only)
router.delete('/categories/:id', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM ai_categories WHERE category_id = ?', [req.params.id]);
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
});

// GET /api/skills
router.get('/', async (req, res, next) => {
  try {
    const { category_id } = req.query;
    let sql = `
      SELECT s.*, c.category_name
      FROM ai_skills s
      JOIN ai_categories c ON s.category_id = c.category_id
    `;
    const params = [];
    if (category_id) {
      sql += ' WHERE s.category_id = ?';
      params.push(category_id);
    }
    sql += ' ORDER BY c.category_name ASC, s.skill_name ASC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/skills (Admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    const { category_id, skill_name, description } = req.body;
    if (!category_id || !skill_name || !description) {
      return res.status(400).json({ error: 'category_id, skill_name, and description are required.' });
    }
    const result = await query(
      'INSERT INTO ai_skills (category_id, skill_name, description) VALUES (?, ?, ?)',
      [Number(category_id), skill_name.trim(), description.trim()]
    );
    const rows = await query(
      `SELECT s.*, c.category_name
       FROM ai_skills s JOIN ai_categories c ON s.category_id = c.category_id
       WHERE s.skill_id = ?`,
      [result.insertId]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/skills/:id (Admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res, next) => {
  try {
    await query('DELETE FROM ai_skills WHERE skill_id = ?', [req.params.id]);
    res.json({ message: 'Skill deleted.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
