const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, query } = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

/**
 * Helper to fetch full user context (user + freelancer/client profile IDs).
 */
async function buildUserPayload(userRow) {
  const payload = {
    user_id: userRow.user_id,
    email: userRow.email,
    role: userRow.role,
    account_status: userRow.account_status,
    freelancer_id: null,
    client_id: null,
    display_name: userRow.email
  };

  if (userRow.role === 'freelancer') {
    const rows = await query(
      'SELECT freelancer_id, full_name FROM freelancers WHERE user_id = ?',
      [userRow.user_id]
    );
    if (rows[0]) {
      payload.freelancer_id = rows[0].freelancer_id;
      payload.display_name = rows[0].full_name;
    }
  } else if (userRow.role === 'client') {
    const rows = await query(
      'SELECT client_id, contact_name, organization_name FROM clients WHERE user_id = ?',
      [userRow.user_id]
    );
    if (rows[0]) {
      payload.client_id = rows[0].client_id;
      payload.display_name = `${rows[0].contact_name} (${rows[0].organization_name})`;
    }
  } else if (userRow.role === 'admin') {
    payload.display_name = 'Platform Administrator';
  } else if (userRow.role === 'manager') {
    payload.display_name = 'Decision Manager';
  }

  return payload;
}

// POST /api/auth/register
router.post('/register', async (req, res, next) => {
  const {
    email,
    password,
    role,
    full_name,
    headline,
    bio,
    hourly_rate,
    experience_years,
    country,
    portfolio_url,
    contact_name,
    organization_name,
    client_type,
    industry,
    website_url
  } = req.body;

  if (!email || !password || !['freelancer', 'client'].includes(role)) {
    return res.status(400).json({
      error: 'Valid email, password, and role (freelancer or client) are required.'
    });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query('SELECT user_id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [userResult] = await conn.query(
      'INSERT INTO users (email, password_hash, role, account_status) VALUES (?, ?, ?, ?)',
      [email.trim().toLowerCase(), passwordHash, role, 'active']
    );
    const userId = userResult.insertId;

    if (role === 'freelancer') {
      if (!full_name || !headline || !hourly_rate || !country) {
        await conn.rollback();
        return res.status(400).json({
          error: 'Freelancer registration requires full_name, headline, hourly_rate, and country.'
        });
      }
      await conn.query(
        `INSERT INTO freelancers
          (user_id, full_name, headline, bio, hourly_rate, experience_years, country, portfolio_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          full_name.trim(),
          headline.trim(),
          bio || '',
          Number(hourly_rate),
          Number(experience_years || 1),
          country.trim(),
          portfolio_url || null
        ]
      );
    } else {
      if (!contact_name || !organization_name || !industry || !country) {
        await conn.rollback();
        return res.status(400).json({
          error: 'Client registration requires contact_name, organization_name, industry, and country.'
        });
      }
      await conn.query(
        `INSERT INTO clients
          (user_id, contact_name, organization_name, client_type, industry, country, website_url)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          contact_name.trim(),
          organization_name.trim(),
          client_type || 'startup',
          industry.trim(),
          country.trim(),
          website_url || null
        ]
      );
    }

    await conn.commit();

    const [userRows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [userId]);
    const payload = await buildUserPayload(userRows[0]);
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    return res.status(201).json({ token, user: payload });
  } catch (err) {
    await conn.rollback();
    return next(err);
  } finally {
    conn.release();
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const users = await query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = users[0];
    if (user.account_status === 'suspended') {
      return res.status(403).json({ error: 'This account is currently suspended. Contact an administrator.' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const payload = await buildUserPayload(user);
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    return res.json({ token, user: payload });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const users = await query('SELECT * FROM users WHERE user_id = ?', [req.user.user_id]);
    if (!users[0]) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const payload = await buildUserPayload(users[0]);
    return res.json({ user: payload });
  } catch (err) {
    return next(err);
  }
});

// GET /api/auth/demo-accounts (Helps evaluators/presenters sign in across all 4 roles)
router.get('/demo-accounts', (_req, res) => {
  res.json({
    default_password: 'Password123!',
    accounts: [
      { role: 'freelancer', label: 'Kavindu Perera (ML & RAG Architect)', email: 'kavindu.perera@aifreelance.io' },
      { role: 'freelancer', label: 'Amaya Silva (Computer Vision Lead)', email: 'amaya.silva@aifreelance.io' },
      { role: 'client', label: 'MedVision Diagnostics Ltd (Client)', email: 'client@medvision.ai' },
      { role: 'client', label: 'FinPulse Analytics UK (Client)', email: 'cto@finpulse.co.uk' },
      { role: 'admin', label: 'Platform Administrator', email: 'admin@aifreelance.io' },
      { role: 'manager', label: 'Decision Maker / Manager', email: 'manager@aifreelance.io' }
    ]
  });
});

module.exports = router;
