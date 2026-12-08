const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const skillsRoutes = require('./routes/skills');
const freelancersRoutes = require('./routes/freelancers');
const clientsRoutes = require('./routes/clients');
const servicesRoutes = require('./routes/services');
const projectsRoutes = require('./routes/projects');
const proposalsRoutes = require('./routes/proposals');
const assignmentsRoutes = require('./routes/assignments');
const paymentsRoutes = require('./routes/payments');
const reviewsRoutes = require('./routes/reviews');
const disputesRoutes = require('./routes/disputes');
const adminRoutes = require('./routes/admin');
const reportsRoutes = require('./routes/reports');
const { query } = require('./config/db');

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());

// Health Check Endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1 AS ok');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: err.message });
  }
});

// Mount Domain API Routes
app.use('/api/auth', authRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/freelancers', freelancersRoutes);
app.use('/api/clients', clientsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/proposals', proposalsRoutes);
app.use('/api/assignments', assignmentsRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/reviews', reviewsRoutes);
app.use('/api/disputes', disputesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reports', reportsRoutes);

// Centralized Error Handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err.message);
  if (err.sqlState === '45000') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Duplicate record violates a unique constraint.' });
  }
  return res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`AI Freelance Platform API running on http://localhost:${PORT}`);
});
