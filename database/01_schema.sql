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
