-- ============================================================================
-- PUSL2019 Information Management & Retrieval - Coursework (C1)
-- Project: AI Projects and Services Freelancing Platform
-- Database: ai_freelance_platform (MySQL 8.0+, 3NF Normalized)
-- ============================================================================

DROP DATABASE IF EXISTS ai_freelance_platform;
CREATE DATABASE ai_freelance_platform
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_freelance_platform;

-- ============================================================================
-- 1. TABLES (DDL WITH CONSTRAINTS)
-- ============================================================================

-- 1.1 Core User Accounts (Authentication & Role Management)
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('freelancer', 'client', 'admin', 'manager') NOT NULL,
  account_status ENUM('active', 'suspended', 'pending') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 1.2 Freelancer Profiles (1:1 with users where role = 'freelancer')
CREATE TABLE freelancers (
  freelancer_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  headline VARCHAR(180) NOT NULL,
  bio TEXT,
  hourly_rate DECIMAL(10, 2) NOT NULL,
  experience_years TINYINT UNSIGNED NOT NULL DEFAULT 0,
  country VARCHAR(80) NOT NULL,
  portfolio_url VARCHAR(255),
  availability_status ENUM('available', 'busy', 'unavailable') NOT NULL DEFAULT 'available',
  avg_rating DECIMAL(3, 2) NOT NULL DEFAULT 0.00,
  total_completed_projects INT UNSIGNED NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_freelancer_user FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_freelancer_rate CHECK (hourly_rate > 0),
  CONSTRAINT chk_freelancer_rating CHECK (avg_rating >= 0.00 AND avg_rating <= 5.00)
) ENGINE=InnoDB;

-- 1.3 Client / Organization Profiles (1:1 with users where role = 'client')
CREATE TABLE clients (
  client_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  contact_name VARCHAR(120) NOT NULL,
  organization_name VARCHAR(150) NOT NULL,
  client_type ENUM('individual', 'startup', 'enterprise', 'academic') NOT NULL DEFAULT 'startup',
  industry VARCHAR(100) NOT NULL,
  country VARCHAR(80) NOT NULL,
  website_url VARCHAR(255),
  verified_status TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_client_user FOREIGN KEY (user_id) REFERENCES users(user_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 1.4 AI Domain Categories (e.g., ML, DL, NLP, Computer Vision, Generative AI)
CREATE TABLE ai_categories (
  category_id INT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

-- 1.5 AI Skills Catalog (belongs to an AI Category)
CREATE TABLE ai_skills (
  skill_id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  skill_name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) NOT NULL,
  CONSTRAINT fk_skill_category FOREIGN KEY (category_id) REFERENCES ai_categories(category_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 1.6 Associative Table: Freelancer Skills (M:N between freelancers and ai_skills)
CREATE TABLE freelancer_skills (
  freelancer_id INT NOT NULL,
  skill_id INT NOT NULL,
  proficiency_level ENUM('beginner', 'intermediate', 'advanced', 'expert') NOT NULL DEFAULT 'intermediate',
  years_experience TINYINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (freelancer_id, skill_id),
  CONSTRAINT fk_fs_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_fs_skill FOREIGN KEY (skill_id) REFERENCES ai_skills(skill_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 1.7 AI Services Offered by Freelancers (1:N from freelancers)
CREATE TABLE ai_services (
  service_id INT AUTO_INCREMENT PRIMARY KEY,
  freelancer_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  base_price DECIMAL(10, 2) NOT NULL,
  delivery_days SMALLINT UNSIGNED NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_service_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_service_category FOREIGN KEY (category_id) REFERENCES ai_categories(category_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_service_price CHECK (base_price > 0),
  CONSTRAINT chk_service_days CHECK (delivery_days >= 1)
) ENGINE=InnoDB;

-- 1.8 AI Projects Posted by Clients
CREATE TABLE projects (
  project_id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  budget_min DECIMAL(10, 2) NOT NULL,
  budget_max DECIMAL(10, 2) NOT NULL,
  deadline_date DATE NOT NULL,
  project_status ENUM('open', 'in_progress', 'completed', 'cancelled', 'disputed') NOT NULL DEFAULT 'open',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_project_client FOREIGN KEY (client_id) REFERENCES clients(client_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_project_category FOREIGN KEY (category_id) REFERENCES ai_categories(category_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_project_budget CHECK (budget_min > 0 AND budget_max >= budget_min)
) ENGINE=InnoDB;

-- 1.9 Associative Table: Required Skills per Project (M:N between projects and ai_skills)
CREATE TABLE project_required_skills (
  project_id INT NOT NULL,
  skill_id INT NOT NULL,
  required_level ENUM('beginner', 'intermediate', 'advanced', 'expert') NOT NULL DEFAULT 'intermediate',
  PRIMARY KEY (project_id, skill_id),
  CONSTRAINT fk_prs_project FOREIGN KEY (project_id) REFERENCES projects(project_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_prs_skill FOREIGN KEY (skill_id) REFERENCES ai_skills(skill_id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 1.10 Project Deliverables & Functional Requirements (1:N from projects)
CREATE TABLE project_requirements (
  requirement_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  requirement_title VARCHAR(180) NOT NULL,
  requirement_detail TEXT NOT NULL,
  priority ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
  is_met TINYINT(1) NOT NULL DEFAULT 0,
  CONSTRAINT fk_req_project FOREIGN KEY (project_id) REFERENCES projects(project_id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 1.11 Proposals Submitted by Freelancers for Projects
CREATE TABLE proposals (
  proposal_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  freelancer_id INT NOT NULL,
  cover_letter TEXT NOT NULL,
  proposed_amount DECIMAL(10, 2) NOT NULL,
  estimated_days SMALLINT UNSIGNED NOT NULL,
  proposal_status ENUM('pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn') NOT NULL DEFAULT 'pending',
  submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_project_freelancer_proposal UNIQUE (project_id, freelancer_id),
  CONSTRAINT fk_proposal_project FOREIGN KEY (project_id) REFERENCES projects(project_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_proposal_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_proposal_amount CHECK (proposed_amount > 0),
  CONSTRAINT chk_proposal_days CHECK (estimated_days >= 1)
) ENGINE=InnoDB;

-- 1.12 Project Assignments (Created when a client selects a freelancer's proposal)
CREATE TABLE project_assignments (
  assignment_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL UNIQUE,
  freelancer_id INT NOT NULL,
  proposal_id INT NOT NULL UNIQUE,
  agreed_amount DECIMAL(10, 2) NOT NULL,
  start_date DATE NOT NULL,
  due_date DATE NOT NULL,
  progress_percent TINYINT UNSIGNED NOT NULL DEFAULT 0,
  assignment_status ENUM('active', 'submitted', 'completed', 'terminated') NOT NULL DEFAULT 'active',
  assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  CONSTRAINT fk_assign_project FOREIGN KEY (project_id) REFERENCES projects(project_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_assign_freelancer FOREIGN KEY (freelancer_id) REFERENCES freelancers(freelancer_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_assign_proposal FOREIGN KEY (proposal_id) REFERENCES proposals(proposal_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_assign_amount CHECK (agreed_amount > 0),
  CONSTRAINT chk_assign_progress CHECK (progress_percent <= 100),
  CONSTRAINT chk_assign_dates CHECK (due_date >= start_date)
) ENGINE=InnoDB;

-- 1.13 Payments Recorded for Project Assignments
CREATE TABLE payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  payer_client_id INT NOT NULL,
  payee_freelancer_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  platform_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  net_payout DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  payment_method ENUM('card', 'bank_transfer', 'escrow', 'paypal') NOT NULL DEFAULT 'escrow',
  payment_status ENUM('pending', 'processing', 'completed', 'refunded', 'failed') NOT NULL DEFAULT 'completed',
  transaction_ref VARCHAR(80) NOT NULL UNIQUE,
  paid_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_assignment FOREIGN KEY (assignment_id) REFERENCES project_assignments(assignment_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_payment_client FOREIGN KEY (payer_client_id) REFERENCES clients(client_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_payment_freelancer FOREIGN KEY (payee_freelancer_id) REFERENCES freelancers(freelancer_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_payment_amount CHECK (amount > 0)
) ENGINE=InnoDB;

-- 1.14 Bidirectional Reviews (Client <-> Freelancer per Assignment)
CREATE TABLE reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  reviewer_user_id INT NOT NULL,
  reviewee_user_id INT NOT NULL,
  reviewer_role ENUM('client', 'freelancer') NOT NULL,
  rating TINYINT UNSIGNED NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_assignment_reviewer UNIQUE (assignment_id, reviewer_user_id),
  CONSTRAINT fk_review_assignment FOREIGN KEY (assignment_id) REFERENCES project_assignments(assignment_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_review_reviewer FOREIGN KEY (reviewer_user_id) REFERENCES users(user_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_review_reviewee FOREIGN KEY (reviewee_user_id) REFERENCES users(user_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_review_rating CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB;

-- 1.15 Complaints & Disputes (Handled by Administrative Staff)
CREATE TABLE disputes (
  dispute_id INT AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT NOT NULL,
  raised_by_user_id INT NOT NULL,
  handled_by_admin_id INT NULL,
  subject VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  dispute_status ENUM('open', 'under_review', 'resolved', 'closed') NOT NULL DEFAULT 'open',
  resolution_notes TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME NULL,
  CONSTRAINT fk_dispute_assignment FOREIGN KEY (assignment_id) REFERENCES project_assignments(assignment_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_dispute_raised_by FOREIGN KEY (raised_by_user_id) REFERENCES users(user_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_dispute_admin FOREIGN KEY (handled_by_admin_id) REFERENCES users(user_id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Helpful Secondary Indexes for Search & Reporting Performance
CREATE INDEX idx_projects_status ON projects(project_status);
CREATE INDEX idx_projects_category ON projects(category_id);
CREATE INDEX idx_proposals_status ON proposals(proposal_status);
CREATE INDEX idx_payments_status ON payments(payment_status);
CREATE INDEX idx_payments_paid_at ON payments(paid_at);
CREATE INDEX idx_disputes_status ON disputes(dispute_status);

-- ============================================================================
-- 2. USER DEFINED FUNCTIONS (UDFs)
-- ============================================================================
DELIMITER //

-- UDF 1: Calculate standard 10% platform commission fee
CREATE FUNCTION fn_calculate_platform_fee(p_amount DECIMAL(10,2))
RETURNS DECIMAL(10,2)
DETERMINISTIC
NO SQL
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RETURN 0.00;
  END IF;
  RETURN ROUND(p_amount * 0.10, 2);
END //

-- UDF 2: Compute average client rating for a given freelancer
CREATE FUNCTION fn_get_freelancer_avg_rating(p_freelancer_id INT)
RETURNS DECIMAL(3,2)
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_avg DECIMAL(3,2);
  SELECT COALESCE(ROUND(AVG(r.rating), 2), 0.00)
  INTO v_avg
  FROM reviews r
  JOIN project_assignments pa ON r.assignment_id = pa.assignment_id
  WHERE pa.freelancer_id = p_freelancer_id
    AND r.reviewer_role = 'client';
  RETURN v_avg;
END //

-- UDF 3: Compute remaining unpaid balance on a project assignment
CREATE FUNCTION fn_get_project_outstanding_balance(p_assignment_id INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_agreed DECIMAL(10,2);
  DECLARE v_paid DECIMAL(10,2);

  SELECT agreed_amount INTO v_agreed
  FROM project_assignments
  WHERE assignment_id = p_assignment_id;

  IF v_agreed IS NULL THEN
    RETURN 0.00;
  END IF;

  SELECT COALESCE(SUM(amount), 0.00) INTO v_paid
  FROM payments
  WHERE assignment_id = p_assignment_id
    AND payment_status = 'completed';

  RETURN GREATEST(v_agreed - v_paid, 0.00);
END //

-- ============================================================================
-- 3. TRIGGERS
-- ============================================================================

-- Trigger 1: When a freelancer is assigned to a project, update project status
--            to 'in_progress', mark chosen proposal 'accepted', and reject others.
CREATE TRIGGER trg_after_assignment_insert
AFTER INSERT ON project_assignments
FOR EACH ROW
BEGIN
  UPDATE projects
  SET project_status = 'in_progress',
      updated_at = NOW()
  WHERE project_id = NEW.project_id;

  UPDATE proposals
  SET proposal_status = 'accepted'
  WHERE proposal_id = NEW.proposal_id;

  UPDATE proposals
  SET proposal_status = 'rejected'
  WHERE project_id = NEW.project_id
    AND proposal_id <> NEW.proposal_id
    AND proposal_status IN ('pending', 'shortlisted');
END //

-- Trigger 2a: Before marking an assignment completed, stamp completion timestamp & 100%
CREATE TRIGGER trg_before_assignment_update
BEFORE UPDATE ON project_assignments
FOR EACH ROW
BEGIN
  IF NEW.assignment_status = 'completed' AND OLD.assignment_status <> 'completed' THEN
    SET NEW.completed_at = NOW();
    SET NEW.progress_percent = 100;
  END IF;
END //

-- Trigger 2b: After marking an assignment completed, close project & increment freelancer counter
CREATE TRIGGER trg_after_assignment_update
AFTER UPDATE ON project_assignments
FOR EACH ROW
BEGIN
  IF NEW.assignment_status = 'completed' AND OLD.assignment_status <> 'completed' THEN
    UPDATE projects
    SET project_status = 'completed',
        updated_at = NOW()
    WHERE project_id = NEW.project_id;

    UPDATE freelancers
    SET total_completed_projects = total_completed_projects + 1
    WHERE freelancer_id = NEW.freelancer_id;
  END IF;
END //

-- Trigger 3: Automatically compute platform_fee and net_payout before recording a payment
CREATE TRIGGER trg_before_payment_insert
BEFORE INSERT ON payments
FOR EACH ROW
BEGIN
  IF NEW.amount <= 0 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Payment amount must be greater than zero.';
  END IF;

  SET NEW.platform_fee = fn_calculate_platform_fee(NEW.amount);
  SET NEW.net_payout = NEW.amount - NEW.platform_fee;

  IF NEW.payment_status = 'completed' AND NEW.paid_at IS NULL THEN
    SET NEW.paid_at = NOW();
  END IF;
END //

-- Trigger 4a: Prevent self-reviews (enforced via trigger since MySQL disallows CHECK on FK columns)
CREATE TRIGGER trg_before_review_insert
BEFORE INSERT ON reviews
FOR EACH ROW
BEGIN
  IF NEW.reviewer_user_id = NEW.reviewee_user_id THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'A user cannot review themselves.';
  END IF;
END //

-- Trigger 4b: Automatically recalculate freelancer average rating after a client review
CREATE TRIGGER trg_after_review_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
  DECLARE v_freelancer_id INT;
  IF NEW.reviewer_role = 'client' THEN
    SELECT freelancer_id INTO v_freelancer_id
    FROM project_assignments
    WHERE assignment_id = NEW.assignment_id;

    IF v_freelancer_id IS NOT NULL THEN
      UPDATE freelancers
      SET avg_rating = fn_get_freelancer_avg_rating(v_freelancer_id)
      WHERE freelancer_id = v_freelancer_id;
    END IF;
  END IF;
END //

DELIMITER ;

-- ============================================================================
-- 4. VIEWS (REPORTING & SUMMARIES)
-- ============================================================================

-- View 1: Freelancer Project & Earnings Summary
CREATE OR REPLACE VIEW vw_freelancer_project_summary AS
SELECT
  f.freelancer_id,
  f.full_name,
  f.headline,
  f.country,
  f.hourly_rate,
  f.availability_status,
  f.avg_rating,
  f.total_completed_projects,
  COUNT(DISTINCT fs.skill_id) AS total_skills,
  COUNT(DISTINCT s.service_id) AS active_services,
  COUNT(DISTINCT pr.proposal_id) AS total_proposals,
  COUNT(DISTINCT CASE WHEN pa.assignment_status = 'active' THEN pa.assignment_id END) AS active_assignments,
  COALESCE((
    SELECT SUM(p.net_payout)
    FROM payments p
    WHERE p.payee_freelancer_id = f.freelancer_id AND p.payment_status = 'completed'
  ), 0.00) AS total_net_earnings
FROM freelancers f
LEFT JOIN freelancer_skills fs ON f.freelancer_id = fs.freelancer_id
LEFT JOIN ai_services s ON f.freelancer_id = s.freelancer_id AND s.is_active = 1
LEFT JOIN proposals pr ON f.freelancer_id = pr.freelancer_id
LEFT JOIN project_assignments pa ON f.freelancer_id = pa.freelancer_id
GROUP BY f.freelancer_id;

-- View 2: Client Project & Spending Summary
CREATE OR REPLACE VIEW vw_client_project_summary AS
SELECT
  c.client_id,
  c.contact_name,
  c.organization_name,
  c.client_type,
  c.industry,
  c.country,
  c.verified_status,
  COUNT(DISTINCT proj.project_id) AS total_projects,
  COUNT(DISTINCT CASE WHEN proj.project_status = 'open' THEN proj.project_id END) AS open_projects,
  COUNT(DISTINCT CASE WHEN proj.project_status = 'in_progress' THEN proj.project_id END) AS active_projects,
  COUNT(DISTINCT CASE WHEN proj.project_status = 'completed' THEN proj.project_id END) AS completed_projects,
  COALESCE((
    SELECT SUM(p.amount)
    FROM payments p
    WHERE p.payer_client_id = c.client_id AND p.payment_status = 'completed'
  ), 0.00) AS total_spent
FROM clients c
LEFT JOIN projects proj ON c.client_id = proj.client_id
GROUP BY c.client_id;

-- View 3: Project Payment & Outstanding Balance Summary
CREATE OR REPLACE VIEW vw_project_payment_summary AS
SELECT
  pa.assignment_id,
  proj.project_id,
  proj.title AS project_title,
  proj.project_status,
  c.client_id,
  c.organization_name AS client_organization,
  f.freelancer_id,
  f.full_name AS freelancer_name,
  pa.agreed_amount,
  COALESCE(SUM(CASE WHEN pay.payment_status = 'completed' THEN pay.amount ELSE 0 END), 0.00) AS total_paid,
  COALESCE(SUM(CASE WHEN pay.payment_status = 'completed' THEN pay.platform_fee ELSE 0 END), 0.00) AS total_platform_fee,
  fn_get_project_outstanding_balance(pa.assignment_id) AS outstanding_balance,
  COUNT(pay.payment_id) AS payment_transactions,
  pa.assignment_status
FROM project_assignments pa
JOIN projects proj ON pa.project_id = proj.project_id
JOIN clients c ON proj.client_id = c.client_id
JOIN freelancers f ON pa.freelancer_id = f.freelancer_id
LEFT JOIN payments pay ON pa.assignment_id = pay.assignment_id
GROUP BY pa.assignment_id;

-- View 4: AI Category Activity & Revenue Report
CREATE OR REPLACE VIEW vw_ai_category_report AS
SELECT
  cat.category_id,
  cat.category_name,
  cat.description,
  COUNT(DISTINCT sk.skill_id) AS skill_count,
  COUNT(DISTINCT srv.service_id) AS service_count,
  COUNT(DISTINCT proj.project_id) AS project_count,
  COALESCE(ROUND(AVG(proj.budget_max), 2), 0.00) AS avg_max_budget,
  COALESCE(SUM(CASE WHEN pay.payment_status = 'completed' THEN pay.amount ELSE 0 END), 0.00) AS total_revenue
FROM ai_categories cat
LEFT JOIN ai_skills sk ON cat.category_id = sk.category_id
LEFT JOIN ai_services srv ON cat.category_id = srv.category_id AND srv.is_active = 1
LEFT JOIN projects proj ON cat.category_id = proj.category_id
LEFT JOIN project_assignments pa ON proj.project_id = pa.project_id
LEFT JOIN payments pay ON pa.assignment_id = pay.assignment_id
GROUP BY cat.category_id;

-- ============================================================================
-- 5. STORED PROCEDURES
-- ============================================================================
DELIMITER //

-- Stored Procedure 1: Register a new AI Project with validation
CREATE PROCEDURE sp_register_project(
  IN p_client_id INT,
  IN p_category_id INT,
  IN p_title VARCHAR(200),
  IN p_description TEXT,
  IN p_budget_min DECIMAL(10,2),
  IN p_budget_max DECIMAL(10,2),
  IN p_deadline_date DATE,
  OUT p_project_id INT
)
BEGIN
  IF p_budget_min <= 0 OR p_budget_max < p_budget_min THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Invalid budget range: budget_max must be >= budget_min and > 0.';
  END IF;

  INSERT INTO projects (client_id, category_id, title, description, budget_min, budget_max, deadline_date, project_status)
  VALUES (p_client_id, p_category_id, p_title, p_description, p_budget_min, p_budget_max, p_deadline_date, 'open');

  SET p_project_id = LAST_INSERT_ID();
END //

-- Stored Procedure 2: Accept a proposal & assign a freelancer atomically
CREATE PROCEDURE sp_assign_freelancer_to_project(
  IN p_proposal_id INT,
  IN p_due_date DATE,
  OUT p_assignment_id INT
)
BEGIN
  DECLARE v_project_id INT;
  DECLARE v_freelancer_id INT;
  DECLARE v_amount DECIMAL(10,2);
  DECLARE v_project_status VARCHAR(20);
  DECLARE v_proposal_status VARCHAR(20);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  START TRANSACTION;

  SELECT pr.project_id, pr.freelancer_id, pr.proposed_amount, pr.proposal_status, proj.project_status
  INTO v_project_id, v_freelancer_id, v_amount, v_proposal_status, v_project_status
  FROM proposals pr
  JOIN projects proj ON pr.project_id = proj.project_id
  WHERE pr.proposal_id = p_proposal_id
  FOR UPDATE;

  IF v_project_id IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Proposal not found.';
  END IF;

  IF v_project_status <> 'open' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Project is not open for assignment.';
  END IF;

  IF v_proposal_status NOT IN ('pending', 'shortlisted') THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Proposal cannot be accepted in its current status.';
  END IF;

  INSERT INTO project_assignments (project_id, freelancer_id, proposal_id, agreed_amount, start_date, due_date)
  VALUES (v_project_id, v_freelancer_id, p_proposal_id, v_amount, CURDATE(), p_due_date);

  SET p_assignment_id = LAST_INSERT_ID();

  COMMIT;
END //

-- Stored Procedure 3: Retrieve & rank freelancers matching required skill IDs
CREATE PROCEDURE sp_retrieve_freelancers_by_skills(
  IN p_skill_ids_csv VARCHAR(255),
  IN p_min_rating DECIMAL(3,2)
)
BEGIN
  SELECT
    f.freelancer_id,
    f.full_name,
    f.headline,
    f.country,
    f.hourly_rate,
    f.experience_years,
    f.availability_status,
    f.avg_rating,
    f.total_completed_projects,
    COUNT(DISTINCT fs.skill_id) AS matched_skills_count,
    GROUP_CONCAT(DISTINCT sk.skill_name ORDER BY sk.skill_name SEPARATOR ', ') AS matched_skills
  FROM freelancers f
  JOIN users u ON f.user_id = u.user_id
  JOIN freelancer_skills fs ON f.freelancer_id = fs.freelancer_id
  JOIN ai_skills sk ON fs.skill_id = sk.skill_id
  WHERE u.account_status = 'active'
    AND f.avg_rating >= COALESCE(p_min_rating, 0.00)
    AND (
      p_skill_ids_csv IS NULL
      OR p_skill_ids_csv = ''
      OR FIND_IN_SET(fs.skill_id, p_skill_ids_csv) > 0
    )
  GROUP BY f.freelancer_id
  ORDER BY matched_skills_count DESC, f.avg_rating DESC, f.total_completed_projects DESC;
END //

-- Stored Procedure 4: Generate revenue & payment trend report for a date range
CREATE PROCEDURE sp_generate_revenue_report(
  IN p_start_date DATE,
  IN p_end_date DATE
)
BEGIN
  SELECT
    DATE_FORMAT(p.paid_at, '%Y-%m') AS billing_month,
    cat.category_name,
    COUNT(p.payment_id) AS completed_payments,
    SUM(p.amount) AS gross_volume,
    SUM(p.platform_fee) AS platform_revenue,
    SUM(p.net_payout) AS freelancer_payouts
  FROM payments p
  JOIN project_assignments pa ON p.assignment_id = pa.assignment_id
  JOIN projects proj ON pa.project_id = proj.project_id
  JOIN ai_categories cat ON proj.category_id = cat.category_id
  WHERE p.payment_status = 'completed'
    AND DATE(p.paid_at) BETWEEN p_start_date AND p_end_date
  GROUP BY DATE_FORMAT(p.paid_at, '%Y-%m'), cat.category_id, cat.category_name
  ORDER BY billing_month DESC, gross_volume DESC;
END //

DELIMITER ;
-- ============================================================================
-- PUSL2019 Information Management & Retrieval - Coursework (C1)
-- Sample Data Script (DML) - >= 10 Meaningful Records per Table
-- Demo Login Password for all seeded accounts: Password123!
-- ============================================================================

USE ai_freelance_platform;

-- 1. Users (26 accounts: 12 Freelancers, 10 Clients, 2 Admins, 2 Managers)
INSERT INTO users (user_id, email, password_hash, role, account_status) VALUES
(1,  'kavindu.perera@aifreelance.io',    '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(2,  'amaya.silva@aifreelance.io',       '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(3,  'liam.oconnor@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(4,  'priya.nair@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(5,  'ethan.chen@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(6,  'sophia.martinez@aifreelance.io',   '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(7,  'dinesh.jayasuriya@aifreelance.io', '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(8,  'hana.takahashi@aifreelance.io',    '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(9,  'marcus.weber@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(10, 'zara.ahmed@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(11, 'noah.patel@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'active'),
(12, 'elena.popova@aifreelance.io',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'freelancer', 'suspended'),
(13, 'client@medvision.ai',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(14, 'cto@finpulse.co.uk',               '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(15, 'ops@agrisense.lk',                 '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(16, 'research@plymouth-lab.ac.uk',      '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(17, 'product@retailiq.io',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(18, 'head.ai@logiflow.de',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(19, 'founder@edugenius.com',            '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(20, 'security@cybervault.sg',           '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(21, 'lead@voicebridge.au',              '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(22, 'director@greengrid.ca',            '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'client',     'active'),
(23, 'admin@aifreelance.io',             '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'admin',      'active'),
(24, 'compliance@aifreelance.io',        '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'admin',      'active'),
(25, 'manager@aifreelance.io',           '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'manager',    'active'),
(26, 'analytics@aifreelance.io',         '$2a$10$nl7un3EcnTICmhHJjqgkZ.y5aRJkUhSlfGDstD4XLg8kZACcgUrqq', 'manager',    'active');

-- 2. Freelancers (12 records)
INSERT INTO freelancers (freelancer_id, user_id, full_name, headline, bio, hourly_rate, experience_years, country, portfolio_url, availability_status) VALUES
(1,  1,  'Kavindu Perera',    'Senior ML & RAG Systems Architect',       'Specialized in production LLM pipelines, vector search, and scikit-learn predictive models.', 65.00, 6, 'Sri Lanka',     'https://github.com/kavindu-ai',    'available'),
(2,  2,  'Amaya Silva',       'Computer Vision & Medical Imaging Lead',  'PhD researcher building YOLO, UNet, and Vision Transformer diagnostics pipelines.',         75.00, 7, 'Sri Lanka',     'https://github.com/amaya-cv',      'available'),
(3,  3,  'Liam O''Connor',    'Generative AI & Fine-Tuning Specialist',  'LoRA/QLoRA fine-tuning of Llama and Mistral models with vLLM inference optimization.',      85.00, 5, 'United Kingdom','https://liamoconnor.dev',          'available'),
(4,  4,  'Priya Nair',        'NLP & Conversational AI Engineer',        'Multilingual transformers, NER, sentiment pipelines, and enterprise knowledge assistants.',   60.00, 5, 'India',         'https://priyanair-nlp.io',         'busy'),
(5,  5,  'Ethan Chen',        'MLOps & Distributed Training Engineer',   'Kubernetes, MLflow, Kubeflow, and Triton Inference Server for high-throughput AI.',         90.00, 8, 'Singapore',     'https://ethanchen.cloud',          'available'),
(6,  6,  'Sophia Martinez',   'Data Analytics & Time-Series Forecaster', 'Demand forecasting, anomaly detection, and interactive BI modeling using XGBoost/Prophet.', 55.00, 4, 'Spain',         'https://sophiamartinez.ai',        'available'),
(7,  7,  'Dinesh Jayasuriya', 'Deep Learning & Edge AI Developer',       'TensorRT, ONNX Runtime, and quantized computer vision deployment on Jetson devices.',      70.00, 6, 'Sri Lanka',     'https://dineshj.tech',             'available'),
(8,  8,  'Hana Takahashi',    'Speech Recognition & Audio AI Specialist','Whisper fine-tuning, speaker diarization, and real-time voice synthesis pipelines.',        80.00, 5, 'Japan',         'https://hanatakahashi.jp',         'busy'),
(9,  9,  'Marcus Weber',      'Reinforcement Learning & Robotics AI',    'PPO/SAC policy optimization and simulation-to-real control systems.',                       95.00, 7, 'Germany',       'https://marcusweber-rl.de',        'available'),
(10, 10, 'Zara Ahmed',        'AI Governance, Fairness & Red-Teaming',   'Bias auditing, EU AI Act compliance frameworks, and adversarial prompt testing.',           72.00, 4, 'UAE',           'https://zaraahmed-ethics.ai',      'available'),
(11, 11, 'Noah Patel',        'Full-Stack GenAI Agent Developer',        'Multi-agent orchestration with LangGraph, tool calling, and FastAPI backends.',             62.00, 3, 'Canada',        'https://noahpatel.dev',            'available'),
(12, 12, 'Elena Popova',      'Classical ML & Fraud Detection Analyst',  'Graph neural networks and gradient boosting for fintech risk scoring.',                     68.00, 5, 'Poland',        'https://elenapopova.ml',           'unavailable');

-- 3. Clients / Organizations (10 records)
INSERT INTO clients (client_id, user_id, contact_name, organization_name, client_type, industry, country, website_url, verified_status) VALUES
(1,  13, 'Dr. Sarah Jenkins',  'MedVision Diagnostics Ltd',   'enterprise', 'Healthcare AI',      'United Kingdom', 'https://medvision.ai',      1),
(2,  14, 'Oliver Brooks',      'FinPulse Analytics UK',       'startup',    'FinTech',            'United Kingdom', 'https://finpulse.co.uk',    1),
(3,  15, 'Ruwan Fernando',     'AgriSense Lanka',             'startup',    'AgriTech',           'Sri Lanka',      'https://agrisense.lk',      1),
(4,  16, 'Prof. Alan Reed',    'Plymouth AI Research Lab',    'academic',   'Higher Education',   'United Kingdom', 'https://plymouth.ac.uk',    1),
(5,  17, 'Maya Lin',           'RetailIQ Commerce',           'enterprise', 'E-Commerce',         'Singapore',      'https://retailiq.io',       1),
(6,  18, 'Lukas Schneider',    'LogiFlow Robotics GmbH',      'enterprise', 'Supply Chain',       'Germany',        'https://logiflow.de',       1),
(7,  19, 'Daniel Carter',      'EduGenius Global',            'startup',    'EdTech',             'United States',  'https://edugenius.com',     1),
(8,  20, 'Wei Tan',            'CyberVault Security',         'enterprise', 'Cybersecurity',      'Singapore',      'https://cybervault.sg',     1),
(9,  21, 'Chloe Bennett',      'VoiceBridge Pty Ltd',         'startup',    'Telecommunications', 'Australia',      'https://voicebridge.au',    0),
(10, 22, 'Claire Tremblay',    'GreenGrid Energy Corp',       'enterprise', 'Clean Energy',       'Canada',         'https://greengrid.ca',      1);

-- 4. AI Categories (10 records)
INSERT INTO ai_categories (category_id, category_name, description) VALUES
(1,  'Machine Learning',           'Supervised, unsupervised, and ensemble predictive modeling.'),
(2,  'Deep Learning',              'Multi-layer neural architectures including CNNs, RNNs, and Transformers.'),
(3,  'Natural Language Processing','Text classification, NER, summarization, and semantic search.'),
(4,  'Computer Vision',            'Object detection, image segmentation, OCR, and visual inspection.'),
(5,  'Generative AI',              'Large Language Models, RAG pipelines, diffusion models, and AI agents.'),
(6,  'Data Analytics',             'Exploratory analytics, forecasting, anomaly detection, and KPI modeling.'),
(7,  'MLOps & Cloud AI',           'Model deployment, CI/CD for ML, monitoring, and GPU serving.'),
(8,  'Reinforcement Learning',     'Sequential decision making, simulation policies, and control agents.'),
(9,  'Speech & Audio AI',          'Automatic speech recognition, TTS synthesis, and audio classification.'),
(10, 'AI Ethics & Governance',     'Bias auditing, explainability (XAI), privacy, and compliance testing.');

-- 5. AI Skills (20 records)
INSERT INTO ai_skills (skill_id, category_id, skill_name, description) VALUES
(1,  1,  'Scikit-Learn',              'Classical ML classification, regression, clustering, and pipelines.'),
(2,  1,  'XGBoost & LightGBM',        'Gradient boosted decision trees for tabular data.'),
(3,  2,  'PyTorch',                   'Deep learning research and production model training.'),
(4,  2,  'TensorFlow & Keras',        'Neural network modeling and SavedModel serving.'),
(5,  3,  'Hugging Face Transformers', 'Pretrained transformer fine-tuning and tokenization.'),
(6,  3,  'spaCy & NLTK',              'Production NLP extraction, POS tagging, and custom NER.'),
(7,  4,  'YOLOv8 / Object Detection', 'Real-time bounding box detection and tracking.'),
(8,  4,  'OpenCV',                    'Image preprocessing, geometric transforms, and video analytics.'),
(9,  5,  'LangChain & LangGraph',     'Agentic workflows, tool use, and retrieval chains.'),
(10, 5,  'RAG & Vector Databases',    'Embeddings, chunking strategies, Qdrant/Pinecone/FAISS.'),
(11, 5,  'LLM Fine-Tuning (LoRA)',    'Parameter-efficient fine-tuning for domain-specific LLMs.'),
(12, 6,  'Time-Series Forecasting',   'Prophet, ARIMA, and temporal fusion forecasting.'),
(13, 6,  'Pandas & SQL Analytics',    'Large-scale feature engineering and analytical querying.'),
(14, 7,  'Docker & Kubernetes ML',    'Containerized GPU inference and scalable microservices.'),
(15, 7,  'MLflow & Experiment Ops',   'Model registry, lineage tracking, and drift monitoring.'),
(16, 7,  'FastAPI ML Serving',        'High-performance async REST endpoints for AI models.'),
(17, 8,  'Stable-Baselines3 / RL',    'PPO, DQN, and custom Gymnasium simulation environments.'),
(18, 9,  'OpenAI Whisper & ASR',      'Multilingual transcription and domain acoustic adaptation.'),
(19, 10, 'SHAP & Explainable AI',     'Feature attribution and transparent model auditing.'),
(20, 10, 'LLM Red-Teaming & Safety',  'Prompt injection testing and guardrail implementation.');

-- 6. Freelancer Skills (36 records - 3 skills per freelancer)
INSERT INTO freelancer_skills (freelancer_id, skill_id, proficiency_level, years_experience) VALUES
(1,  1,  'expert',       6), (1,  9,  'expert',       3), (1,  10, 'expert',       3),
(2,  3,  'expert',       7), (2,  7,  'expert',       5), (2,  8,  'advanced',     6),
(3,  5,  'expert',       5), (3,  11, 'expert',       3), (3,  10, 'advanced',     3),
(4,  5,  'expert',       5), (4,  6,  'expert',       5), (4,  10, 'intermediate', 2),
(5,  14, 'expert',       7), (5,  15, 'expert',       6), (5,  16, 'expert',       5),
(6,  2,  'expert',       4), (6,  12, 'expert',       4), (6,  13, 'expert',       4),
(7,  3,  'advanced',     5), (7,  7,  'expert',       4), (7,  14, 'advanced',     4),
(8,  18, 'expert',       5), (8,  3,  'advanced',     4), (8,  16, 'advanced',     3),
(9,  17, 'expert',       6), (9,  3,  'expert',       6), (9,  8,  'intermediate', 3),
(10, 19, 'expert',       4), (10, 20, 'expert',       3), (10, 1,  'advanced',     4),
(11, 9,  'expert',       3), (11, 10, 'advanced',     3), (11, 16, 'advanced',     3),
(12, 1,  'expert',       5), (12, 2,  'expert',       5), (12, 13, 'advanced',     5);

-- 7. AI Services (14 records)
INSERT INTO ai_services (service_id, freelancer_id, category_id, title, description, base_price, delivery_days, is_active) VALUES
(1,  1,  5, 'Enterprise RAG Knowledge Assistant',       'End-to-end document ingestion, hybrid vector search, and citation-backed Q&A API.', 1800.00, 14, 1),
(2,  1,  1, 'Tabular Churn & Lead Scoring Model',       'Feature engineering, Scikit-Learn/XGBoost training, and FastAPI scoring service.',    950.00,  7, 1),
(3,  2,  4, 'Custom YOLOv8 Defect Detection Pipeline',   'Dataset labeling review, YOLOv8 training, and ONNX export for visual QA.',         1600.00, 12, 1),
(4,  2,  2, 'Medical Image Segmentation Prototype',     'UNet/SegFormer PyTorch pipeline with Dice/IoU evaluation report.',                 2200.00, 16, 1),
(5,  3,  5, 'Domain LLM LoRA Fine-Tuning Package',      'Curate instruction dataset, QLoRA fine-tune open-weights LLM, and benchmark.',      2500.00, 14, 1),
(6,  4,  3, 'Multilingual Sentiment & NER Engine',      'Fine-tuned Hugging Face transformer for entity extraction and sentiment.',          1100.00, 10, 1),
(7,  5,  7, 'Production Kubernetes ML Serving Setup',   'Dockerize model with FastAPI/Triton, MLflow registry, and Prometheus metrics.',    2100.00, 10, 1),
(8,  6,  6, 'Retail Demand & Inventory Forecast Suite', 'Multi-horizon time-series forecasting with confidence intervals and dashboards.',   1250.00,  9, 1),
(9,  7,  4, 'Edge AI Jetson TensorRT Optimization',     'Convert PyTorch vision model to FP16/INT8 TensorRT engine for edge hardware.',     1400.00,  8, 1),
(10, 8,  9, 'Custom Whisper ASR & Diarization API',     'Domain-adapted speech-to-text pipeline with speaker labels and timestamps.',        1750.00, 11, 1),
(11, 9,  8, 'Gymnasium RL Environment & PPO Agent',     'Custom simulation environment design and reward-shaping PPO policy training.',     2600.00, 18, 1),
(12, 10, 10,'AI Fairness & EU AI Act Readiness Audit',  'SHAP explainability report, demographic parity metrics, and risk register.',       1350.00,  7, 1),
(13, 10, 5, 'LLM Guardrails & Red-Teaming Assessment',  'Automated jailbreak/prompt-injection stress test and NeMo/custom guardrails.',     1500.00,  8, 1),
(14, 11, 5, 'Multi-Agent Workflow Automation Bot',      'LangGraph multi-agent system with structured tool calling and web dashboard.',      1450.00, 10, 1);

-- 8. Projects (13 records: inserted initially as 'open', assignments & updates below drive statuses)
INSERT INTO projects (project_id, client_id, category_id, title, description, budget_min, budget_max, deadline_date, project_status) VALUES
(1,  1,  4, 'Chest X-Ray Anomaly Detection Model',          'Build a PyTorch vision model to flag pulmonary nodules with Grad-CAM visual heatmaps.',               2200.00, 3200.00, '2026-10-30', 'open'),
(2,  2,  1, 'Real-Time Credit Transaction Fraud Scorer',    'Gradient boosted fraud classifier with <40ms inference latency and SHAP explanations.',                  1800.00, 2600.00, '2026-11-10', 'open'),
(3,  3,  4, 'Drone Leaf Disease Classification System',     'Edge-ready CNN/YOLO model to detect paddy leaf blight from aerial drone imagery.',                   1500.00, 2200.00, '2026-11-18', 'open'),
(4,  4,  5, 'Academic Research Paper RAG Assistant',        'Citation-strict RAG chatbot indexing 5,000+ university PDF papers using hybrid retrieval.',            1600.00, 2400.00, '2026-11-25', 'open'),
(5,  5,  6, 'Multi-Warehouse Demand Forecasting Engine',    'Weekly SKU demand predictions across 40 retail warehouses with seasonality modeling.',                 1400.00, 2100.00, '2026-11-28', 'open'),
(6,  8,  10,'Enterprise LLM Prompt Injection Red-Team',     'Comprehensive adversarial audit and guardrail layer for internal customer support LLM.',               1500.00, 2300.00, '2026-12-01', 'open'),
(7,  6,  8, 'Warehouse AGV Path Optimization RL Policy',    'Reinforcement learning scheduler reducing autonomous guided vehicle congestion by 20%.',              2800.00, 4000.00, '2027-01-15', 'open'),
(8,  7,  5, 'Adaptive STEM Tutor Fine-Tuned LLM',           'LoRA fine-tune Llama-3 8B on Socratic STEM tutoring dialogues with rubric evaluation.',                2400.00, 3500.00, '2027-01-22', 'open'),
(9,  9,  9, 'Australian Accent Call-Center ASR Pipeline',   'Fine-tuned Whisper transcription with dual-channel speaker diarization and PII redaction.',            1900.00, 2800.00, '2027-01-30', 'open'),
(10, 10, 7, 'Solar Grid Forecasting MLOps Platform',        'Containerized MLflow + Kubernetes pipeline for hourly solar output predictions.',                     2200.00, 3100.00, '2027-02-05', 'open'),
(11, 1,  3, 'Clinical Discharge Summary NER Extractor',     'Extract medications, dosages, and follow-ups from unstructured clinical notes using spaCy/HF.',       1400.00, 2100.00, '2027-02-20', 'open'),
(12, 2,  5, 'Autonomous Financial Compliance Agent',        'LangGraph agent verifying regulatory disclosures against FCA rulebooks with audit logs.',             2000.00, 3000.00, '2027-03-01', 'open'),
(13, 5,  4, 'Automated Warehouse Barcode & Damage Scanner', 'Real-time OpenCV + YOLOv8 conveyor belt inspection service with FastAPI webhook alerts.',              1700.00, 2500.00, '2027-03-10', 'open');

-- 9. Project Required Skills (28 records)
INSERT INTO project_required_skills (project_id, skill_id, required_level) VALUES
(1,  3,  'expert'),   (1,  8,  'advanced'),
(2,  2,  'expert'),   (2,  19, 'advanced'), (2,  16, 'intermediate'),
(3,  7,  'expert'),   (3,  3,  'advanced'),
(4,  9,  'expert'),   (4,  10, 'expert'),
(5,  12, 'expert'),   (5,  13, 'advanced'), (5,  2,  'intermediate'),
(6,  20, 'expert'),   (6,  19, 'advanced'),
(7,  17, 'expert'),   (7,  3,  'expert'),
(8,  11, 'expert'),   (8,  5,  'advanced'),
(9,  18, 'expert'),   (9,  16, 'advanced'),
(10, 14, 'expert'),   (10, 15, 'expert'),   (10, 16, 'advanced'),
(11, 5,  'advanced'), (11, 6,  'expert'),
(12, 9,  'expert'),   (12, 10, 'advanced'),
(13, 7,  'expert'),   (13, 8,  'advanced');

-- 10. Project Requirements (26 records)
INSERT INTO project_requirements (requirement_id, project_id, requirement_title, requirement_detail, priority, is_met) VALUES
(1,  1,  'AUC-ROC >= 0.92 on validation split',    'Evaluate model on held-out clinical radiology test set.',               'critical', 1),
(2,  1,  'Grad-CAM overlay API',                   'Return PNG heatmap overlay alongside bounding probability.',            'high',     1),
(3,  2,  'Sub-40ms p95 scoring latency',           'FastAPI microservice benchmarked under 200 concurrent requests.',       'critical', 1),
(4,  2,  'SHAP per-transaction reason codes',      'Include top 3 risk contributors per flagged transaction.',              'high',     1),
(5,  3,  'ONNX export under 45MB',                 'Quantized model capable of running on Jetson Orin Nano.',               'critical', 1),
(6,  3,  '5-class disease confusion matrix',       'Document precision/recall across all 5 paddy leaf classes.',            'medium',   1),
(7,  4,  'Page-level PDF citations',               'Every generated answer must include clickable source document + page.', 'critical', 1),
(8,  4,  'Hybrid BM25 + dense vector search',      'Combine sparse keyword matching with dense embeddings.',                'high',     1),
(9,  5,  'MAPE below 8% on 4-week horizon',        'Validate rolling forecast accuracy across top 100 SKUs.',               'critical', 1),
(10, 5,  'CSV and JSON forecast export',           'Provide automated weekly batch export endpoint.',                      'medium',   1),
(11, 6,  'OWASP LLM Top 10 test suite',            'Automated pytest suite covering prompt injection and data leakage.',     'critical', 1),
(12, 6,  'Input/Output guardrail middleware',      'Block PII leakage and system prompt extraction attempts.',            'high',     1),
(13, 7,  'Custom Gymnasium multi-AGV grid',        'Simulate 25 autonomous robots with dynamic obstacle spawning.',         'critical', 1),
(14, 7,  '20% throughput gain vs A* baseline',     'Benchmark PPO policy against deterministic shortest-path baseline.',     'high',     0),
(15, 8,  'LoRA adapter weights + GGUF quant',      'Deliver HuggingFace adapter and 4-bit GGUF model artifact.',             'high',     1),
(16, 8,  'Socratic guidance rubric >= 85%',        'Ensure model asks guiding questions rather than giving direct answers.', 'critical', 0),
(17, 9,  'Word Error Rate <= 7.5%',                'Benchmark on 10 hours of Australian English telephony audio.',          'critical', 1),
(18, 9,  'Speaker diarization + PII masking',      'Separate Agent/Customer tracks and redact card numbers.',              'high',     1),
(19, 10, 'MLflow model registry integration',      'Automate model promotion from Staging to Production.',                  'high',     1),
(20, 10, 'Kubernetes Helm chart + HPA',            'Scale inference pods automatically based on CPU/queue depth.',          'critical', 0),
(21, 11, 'HIPAA-safe de-identification pass',      'Mask patient names and dates before entity extraction.',                'critical', 0),
(22, 11, 'JSON FHIR MedicationStatement output',   'Map extracted drug name, dosage, and frequency to FHIR schema.',        'high',     0),
(23, 12, 'Tool-augmented FCA citation lookup',     'Query indexed regulatory clauses before compliance verdict.',           'critical', 0),
(24, 12, 'Immutable decision audit trail',         'Persist every agent step and tool output for review.',                  'high',     0),
(25, 13, '30 FPS video stream processing',         'Detect damaged cartons and decode barcodes in real time.',              'critical', 0),
(26, 13, 'Webhook alert on damaged parcel',        'Emit JSON payload with snapshot URL within 500ms.',                     'medium',   0);

-- 11. Proposals (20 records across projects 1..13)
INSERT INTO proposals (proposal_id, project_id, freelancer_id, cover_letter, proposed_amount, estimated_days, proposal_status) VALUES
(1,  1,  2,  '7 years in medical imaging; I can deliver ResNet/DenseNet + Grad-CAM with full clinical metrics.', 2800.00, 21, 'pending'),
(2,  1,  7,  'Experienced in PyTorch classification and Grad-CAM heatmaps with clean FastAPI deployment.',        2950.00, 24, 'pending'),
(3,  2,  12, 'Built real-time LightGBM fraud pipelines with SHAP reason codes under 25ms latency.',               2300.00, 18, 'pending'),
(4,  2,  1,  'Can deliver XGBoost + SHAP FastAPI service with automated drift checks.',                           2450.00, 20, 'pending'),
(5,  3,  7,  'Specialist in YOLOv8 + Jetson ONNX quantization for agricultural drone vision.',                   1950.00, 16, 'pending'),
(6,  3,  2,  'Can train multi-class YOLOv8 leaf disease detector with confusion matrix evaluation.',             2100.00, 18, 'pending'),
(7,  4,  1,  'Architected multiple academic RAG systems with hybrid BM25 + Qdrant citations.',                    2150.00, 18, 'pending'),
(8,  4,  11, 'LangGraph RAG pipeline with exact page bounding-box citations and FastAPI UI.',                     2200.00, 20, 'pending'),
(9,  5,  6,  'Expert in multi-warehouse Prophet/LightGBM demand forecasting and rolling backtests.',              1850.00, 15, 'pending'),
(10, 6,  10, 'Certified AI auditor; I will execute OWASP LLM Top 10 red-teaming and guardrail filters.',          2000.00, 12, 'pending'),
(11, 7,  9,  '7 years building custom Gymnasium environments and PPO policies for robotics fleets.',             3400.00, 28, 'pending'),
(12, 8,  3,  'Fine-tuned dozens of Llama-3 educational adapters using QLoRA and DPO alignment.',                 3000.00, 21, 'pending'),
(13, 9,  8,  'Specialist in Whisper acoustic adaptation, pyannote diarization, and PII audio redaction.',         2500.00, 18, 'pending'),
(14, 10, 5,  'Production Kubernetes + MLflow + Triton deployment tailored for solar energy grids.',              2800.00, 20, 'pending'),
(15, 11, 4,  'Built clinical NER models with spaCy and BioBERT mapped to FHIR JSON.',                          1850.00, 14, 'pending'),
(16, 11, 1,  'Can integrate BioClinicalBERT NER with regex/spaCy post-processing.',                             1950.00, 16, 'pending'),
(17, 12, 11, 'Experienced in LangGraph compliance agents with deterministic audit logs.',                       2600.00, 18, 'pending'),
(18, 12, 1,  'Can architect multi-step RAG compliance verifier with structured outputs.',                       2750.00, 20, 'pending'),
(19, 13, 2,  'YOLOv8 + OpenCV barcode/damage detection pipeline at 35+ FPS.',                                   2200.00, 16, 'pending'),
(20, 13, 7,  'TensorRT accelerated conveyor scanner with FastAPI webhook integration.',                         2350.00, 15, 'pending');

-- 12. Project Assignments (10 records for projects 1..10)
--     Inserting fires trg_after_assignment_insert -> projects 1..10 become 'in_progress',
--     chosen proposals become 'accepted', competing proposals become 'rejected'.
INSERT INTO project_assignments (assignment_id, project_id, freelancer_id, proposal_id, agreed_amount, start_date, due_date, progress_percent, assignment_status) VALUES
(1,  1,  2,  1,  2800.00, '2026-09-01', '2026-09-25', 90, 'active'),
(2,  2,  12, 3,  2300.00, '2026-09-05', '2026-09-28', 95, 'active'),
(3,  3,  7,  5,  1950.00, '2026-09-10', '2026-10-02', 90, 'active'),
(4,  4,  1,  7,  2150.00, '2026-09-15', '2026-10-10', 85, 'active'),
(5,  5,  6,  9,  1850.00, '2026-09-20', '2026-10-12', 95, 'active'),
(6,  6,  10, 10, 2000.00, '2026-10-01', '2026-10-18', 90, 'active'),
(7,  7,  9,  11, 3400.00, '2026-11-01', '2026-12-20', 60, 'active'),
(8,  8,  3,  12, 3000.00, '2026-11-05', '2026-12-22', 45, 'active'),
(9,  9,  8,  13, 2500.00, '2026-11-10', '2026-12-25', 75, 'submitted'),
(10, 10, 5,  14, 2800.00, '2026-11-12', '2026-12-28', 50, 'active');

-- Mark assignments 1..6 as completed -> fires trg_before_assignment_update & trg_after_assignment_update
UPDATE project_assignments SET assignment_status = 'completed' WHERE assignment_id IN (1, 2, 3, 4, 5, 6);

-- Mark project 10 as disputed for realistic admin dispute scenario
UPDATE projects SET project_status = 'disputed' WHERE project_id = 10;

-- 13. Payments (12 records - trg_before_payment_insert auto-computes platform_fee & net_payout)
INSERT INTO payments (payment_id, assignment_id, payer_client_id, payee_freelancer_id, amount, payment_method, payment_status, transaction_ref, paid_at) VALUES
(1,  1, 1,  2,  1400.00, 'escrow',        'completed', 'TXN-2026-0001', '2026-09-10 10:15:00'),
(2,  1, 1,  2,  1400.00, 'escrow',        'completed', 'TXN-2026-0002', '2026-09-26 16:40:00'),
(3,  2, 2,  12, 2300.00, 'bank_transfer', 'completed', 'TXN-2026-0003', '2026-09-29 11:20:00'),
(4,  3, 3,  7,  1950.00, 'card',          'completed', 'TXN-2026-0004', '2026-10-03 14:05:00'),
(5,  4, 4,  1,  1075.00, 'bank_transfer', 'completed', 'TXN-2026-0005', '2026-09-22 09:30:00'),
(6,  4, 4,  1,  1075.00, 'bank_transfer', 'completed', 'TXN-2026-0006', '2026-10-11 15:10:00'),
(7,  5, 5,  6,  1850.00, 'card',          'completed', 'TXN-2026-0007', '2026-10-13 13:45:00'),
(8,  6, 8,  10, 2000.00, 'escrow',        'completed', 'TXN-2026-0008', '2026-10-19 17:00:00'),
(9,  7, 6,  9,  1700.00, 'escrow',        'completed', 'TXN-2026-0009', '2026-11-15 12:00:00'),
(10, 8, 7,  3,  1500.00, 'card',          'completed', 'TXN-2026-0010', '2026-11-20 14:30:00'),
(11, 9, 9,  8,  1250.00, 'paypal',        'completed', 'TXN-2026-0011', '2026-11-28 09:50:00'),
(12, 10,10, 5,  1400.00, 'escrow',        'pending',   'TXN-2026-0012', NULL);

-- 14. Reviews (12 records: 6 client->freelancer + 6 freelancer->client; fires trg_after_review_insert)
INSERT INTO reviews (review_id, assignment_id, reviewer_user_id, reviewee_user_id, reviewer_role, rating, comment) VALUES
(1,  1, 13, 2,  'client',     5, 'Amaya exceeded clinical AUC targets and delivered crisp Grad-CAM visualizations ahead of schedule.'),
(2,  1, 2,  13, 'freelancer', 5, 'MedVision provided well-curated DICOM samples and prompt radiologist feedback.'),
(3,  2, 14, 12, 'client',     5, 'Sub-25ms scoring latency in production with transparent SHAP codes. Outstanding work.'),
(4,  2, 12, 14, 'freelancer', 4, 'Clear requirements and smooth engineering collaboration throughout.'),
(5,  3, 15, 7,  'client',     5, 'Jetson ONNX deployment worked immediately in field drone trials.'),
(6,  3, 7,  15, 'freelancer', 5, 'AgriSense team shared labeled field datasets promptly.'),
(7,  4, 16, 1,  'client',     5, 'Academic citation accuracy is 100% grounded. Great retrieval engineering by Kavindu.'),
(8,  4, 1,  16, 'freelancer', 5, 'Wonderful research group with clear evaluation benchmarks.'),
(9,  5, 17, 6,  'client',     4, 'MAPE dropped below 7% across our primary warehouses. Minor schema tweaks handled quickly.'),
(10, 5, 6,  17, 'freelancer', 5, 'Very organized data engineering team and fast milestone sign-off.'),
(11, 6, 20, 10, 'client',     5, 'Zara uncovered critical prompt-injection vectors and shipped clean NeMo guardrails.'),
(12, 6, 10, 20, 'freelancer', 5, 'Security team was proactive and responsive during red-team exercises.');

-- 15. Disputes / Complaints (10 records for Admin handling)
INSERT INTO disputes (dispute_id, assignment_id, raised_by_user_id, handled_by_admin_id, subject, description, dispute_status, resolution_notes, resolved_at) VALUES
(1,  10, 22, 23, 'Milestone 2 Kubernetes Helm deployment delayed', 'Cluster GPU node autoscaling script failed staging verification; awaiting updated Helm chart.', 'open', NULL, NULL),
(2,  9,  21, 23, 'PII redaction regex missed synthetic ABN format', 'Some test call transcripts kept Australian Business Numbers unmasked.', 'under_review', 'Admin requested freelancer to patch regex rule and resubmit test audio.', NULL),
(3,  7,  9,  24, 'Client expanded AGV grid size mid-sprint', 'Grid grew from 25 to 60 agents without adjusting compute budget.', 'under_review', 'Mediation scheduled between LogiFlow and Marcus Weber.', NULL),
(4,  8,  19, 23, 'Clarification on Socratic evaluation rubric', 'Client requested additional 200 chemistry dialogue samples in benchmark.', 'resolved', 'Agreed on 100 bonus samples included within existing milestone.', '2026-11-22 15:30:00'),
(5,  5,  17, 24, 'Timezone column mismatch in CSV export', 'Exported timestamps used UTC instead of SGT.', 'resolved', 'Freelancer patched timezone parameter; verified by client.', '2026-10-12 18:10:00'),
(6,  4,  1,  23, 'Delayed university VPN credentials', 'Access to PDF corpus took 4 extra days due to IT onboarding.', 'closed', 'Due date extended by 4 days by mutual consent.', '2026-09-21 11:00:00'),
(7,  3,  15, 24, 'Missing lighting augmentation in edge test', 'Shadowed dusk images dropped recall slightly.', 'resolved', 'Added synthetic low-light augmentation; re-verified at 91% mAP.', '2026-10-01 14:20:00'),
(8,  2,  14, 23, 'SHAP JSON payload nesting change', 'Requested flat key-value format for legacy gateway compatibility.', 'closed', 'Adapter updated and accepted.', '2026-09-27 16:00:00'),
(9,  6,  20, 24, 'Request for executive PDF summary format', 'Needed board-ready PDF alongside pytest JSON output.', 'resolved', 'Executive summary delivered and signed off.', '2026-10-18 12:45:00'),
(10, 1,  13, 23, 'DICOM metadata anonymization check', 'Double-check patient tags stripped prior to model input.', 'closed', 'Confirmed full DICOM tag scrubbing in preprocessing script.', '2026-09-24 10:05:00');
