const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/services
router.get('/', async (req, res, next) => {
  try {
    const { category_id, freelancer_id, search } = req.query;
    let sql = `
      SELECT
        s.*,
        cat.category_name,
        f.full_name AS freelancer_name,
        f.headline AS freelancer_headline,
        f.avg_rating,
        f.country
      FROM ai_services s
      JOIN ai_categories cat ON s.category_id = cat.category_id
      JOIN freelancers f ON s.freelancer_id = f.freelancer_id
      WHERE 1=1
    `;
    const params = [];

    if (category_id) {
      sql += ' AND s.category_id = ?';
      params.push(Number(category_id));
    }
    if (freelancer_id) {
      sql += ' AND s.freelancer_id = ?';
      params.push(Number(freelancer_id));
    } else {
      sql += ' AND s.is_active = 1';
    }
    if (search) {
      sql += ' AND (s.title LIKE ? OR s.description LIKE ? OR f.full_name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' ORDER BY s.created_at DESC';
    const rows = await query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/services (Freelancer creates an AI service offering)
router.post('/', authenticateToken, authorizeRoles('freelancer'), async (req, res, next) => {
  try {
    const { category_id, title, description, base_price, delivery_days } = req.body;
    if (!category_id || !title || !description || !base_price || !delivery_days) {
      return res.status(400).json({ error: 'All service fields are required.' });
    }
    const result = await query(
      `INSERT INTO ai_services (freelancer_id, category_id, title, description, base_price, delivery_days)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.freelancer_id, Number(category_id), title.trim(), description.trim(), Number(base_price), Number(delivery_days)]
    );
    const created = await query('SELECT * FROM ai_services WHERE service_id = ?', [result.insertId]);
    return res.status(201).json(created[0]);
  } catch (err) {
    return next(err);
  }
});

// PUT /api/services/:id (Freelancer updates own service)
router.put('/:id', authenticateToken, authorizeRoles('freelancer', 'admin'), async (req, res, next) => {
  try {
    const existing = await query('SELECT * FROM ai_services WHERE service_id = ?', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Service not found.' });
    if (req.user.role === 'freelancer' && existing[0].freelancer_id !== req.user.freelancer_id) {
      return res.status(403).json({ error: 'You can only edit your own services.' });
    }

    const { category_id, title, description, base_price, delivery_days, is_active } = req.body;
    await query(
      `UPDATE ai_services
       SET category_id = ?, title = ?, description = ?, base_price = ?, delivery_days = ?, is_active = ?
       WHERE service_id = ?`,
      [
        Number(category_id || existing[0].category_id),
        title ?? existing[0].title,
        description ?? existing[0].description,
        Number(base_price || existing[0].base_price),
        Number(delivery_days || existing[0].delivery_days),
        is_active !== undefined ? Number(is_active) : existing[0].is_active,
        req.params.id
      ]
    );
    const updated = await query('SELECT * FROM ai_services WHERE service_id = ?', [req.params.id]);
    return res.json(updated[0]);
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/services/:id
router.delete('/:id', authenticateToken, authorizeRoles('freelancer', 'admin'), async (req, res, next) => {
  try {
    const existing = await query('SELECT * FROM ai_services WHERE service_id = ?', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Service not found.' });
    if (req.user.role === 'freelancer' && existing[0].freelancer_id !== req.user.freelancer_id) {
      return res.status(403).json({ error: 'You can only delete your own services.' });
    }
    await query('DELETE FROM ai_services WHERE service_id = ?', [req.params.id]);
    return res.json({ message: 'Service deleted.' });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
