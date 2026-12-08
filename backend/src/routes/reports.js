const express = require('express');
const { query } = require('../config/db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/overview (KPIs & Views for Dashboard & Manager Analytics)
router.get('/overview', authenticateToken, async (req, res, next) => {
  try {
    const [
      [kpis],
      categoryReport,
      freelancerSummary,
      clientSummary,
      paymentSummary
    ] = await Promise.all([
      query(`
        SELECT
          (SELECT COUNT(*) FROM freelancers) AS total_freelancers,
          (SELECT COUNT(*) FROM clients) AS total_clients,
          (SELECT COUNT(*) FROM projects) AS total_projects,
          (SELECT COUNT(*) FROM projects WHERE project_status = 'open') AS open_projects,
          (SELECT COUNT(*) FROM projects WHERE project_status = 'in_progress') AS active_projects,
          (SELECT COUNT(*) FROM projects WHERE project_status = 'completed') AS completed_projects,
          (SELECT COUNT(*) FROM ai_services WHERE is_active = 1) AS active_services,
          (SELECT COUNT(*) FROM disputes WHERE dispute_status IN ('open', 'under_review')) AS open_disputes,
          (SELECT COALESCE(SUM(amount), 0.00) FROM payments WHERE payment_status = 'completed') AS gross_revenue,
          (SELECT COALESCE(SUM(platform_fee), 0.00) FROM payments WHERE payment_status = 'completed') AS total_platform_fees
      `),
      query('SELECT * FROM vw_ai_category_report ORDER BY total_revenue DESC, project_count DESC'),
      query('SELECT * FROM vw_freelancer_project_summary ORDER BY total_net_earnings DESC, avg_rating DESC'),
      query('SELECT * FROM vw_client_project_summary ORDER BY total_spent DESC, total_projects DESC'),
      query('SELECT * FROM vw_project_payment_summary ORDER BY agreed_amount DESC')
    ]);

    res.json({
      kpis,
      categoryReport,
      freelancerSummary,
      clientSummary,
      paymentSummary
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/reports/revenue (Calls Stored Procedure sp_generate_revenue_report)
router.get('/revenue', authenticateToken, authorizeRoles('manager', 'admin'), async (req, res, next) => {
  try {
    const startDate = req.query.startDate || '2026-01-01';
    const endDate = req.query.endDate || '2027-12-31';
    const [rows] = await query('CALL sp_generate_revenue_report(?, ?)', [startDate, endDate]);
    res.json(rows || []);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
