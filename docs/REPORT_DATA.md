# PUSL2019 — Deliverable 1 Technical Reference (AI Projects & Services Freelancing Platform)

This document summarizes the database design, relational mapping, 3NF normalization, data dictionary, SQL programmability (Triggers, UDFs, Views, Stored Procedures), and critical evaluation to support **Deliverable 1 (Project Report)**.

---

## 1. Key Design Assumptions
1. **Unified Authentication (`users`) + Role-Specific Subtypes (`freelancers`, `clients`)**: Every user authenticates through `users` (`email`, `password_hash`, `role`), while specialized profile attributes live in `freelancers` (1:1) and `clients` (1:1). Administrative staff and managers authenticate directly via `users`.
2. **One Active Assignment per Project**: A client may receive multiple proposals (`proposals`), but only one proposal can be accepted to form a `project_assignments` record (`project_id UNIQUE`).
3. **Unique Proposal per Freelancer per Project**: A freelancer may submit at most one proposal per project (`UNIQUE(project_id, freelancer_id)`).
4. **Tiered Platform Commission**: Every completed payment automatically deducts a 10% platform commission (`fn_calculate_platform_fee`), crediting `net_payout = amount - platform_fee` to the freelancer.
5. **Milestone/Partial Payments Supported**: Multiple `payments` rows may reference a single `assignment_id`, with remaining balance computed dynamically via `fn_get_project_outstanding_balance(assignment_id)`.
6. **Bidirectional Reviews**: Both the client and the assigned freelancer may submit one review per assignment (`UNIQUE(assignment_id, reviewer_user_id)`). Only client reviews update `freelancers.avg_rating`.

---

## 2. Entity-Relationship (ER) Model

```mermaid
erDiagram
    USERS ||--o| FREELANCERS : "has profile"
    USERS ||--o| CLIENTS : "has profile"
    AI_CATEGORIES ||--|{ AI_SKILLS : "contains"
    AI_CATEGORIES ||--o{ AI_SERVICES : "classifies"
    AI_CATEGORIES ||--o{ PROJECTS : "classifies"
    FREELANCERS ||--|{ FREELANCER_SKILLS : "possesses"
    AI_SKILLS ||--o{ FREELANCER_SKILLS : "mapped to"
    FREELANCERS ||--o{ AI_SERVICES : "offers"
    CLIENTS ||--o{ PROJECTS : "posts"
    PROJECTS ||--|{ PROJECT_REQUIRED_SKILLS : "requires"
    AI_SKILLS ||--o{ PROJECT_REQUIRED_SKILLS : "needed by"
    PROJECTS ||--|{ PROJECT_REQUIREMENTS : "specifies"
    PROJECTS ||--o{ PROPOSALS : "receives"
    FREELANCERS ||--o{ PROPOSALS : "submits"
    PROJECTS ||--o| PROJECT_ASSIGNMENTS : "assigned via"
    PROPOSALS ||--o| PROJECT_ASSIGNMENTS : "accepted into"
    FREELANCERS ||--o{ PROJECT_ASSIGNMENTS : "executes"
    PROJECT_ASSIGNMENTS ||--o{ PAYMENTS : "funded by"
    CLIENTS ||--o{ PAYMENTS : "pays"
    FREELANCERS ||--o{ PAYMENTS : "receives"
    PROJECT_ASSIGNMENTS ||--o{ REVIEWS : "evaluated in"
    PROJECT_ASSIGNMENTS ||--o{ DISPUTES : "escalated in"
```

---

## 3. Step-by-Step Relational Mapping (ER → Relational Schema)
1. **Strong Entities**: `users`, `ai_categories` mapped directly with surrogate primary keys (`user_id`, `category_id`).
2. **1:1 Specialization Subtypes**: `freelancers` and `clients` receive `user_id` as a `UNIQUE` Foreign Key referencing `users(user_id)`.
3. **1:N Weak/Dependent Relationships**:
   - `ai_skills(category_id -> ai_categories)`
   - `ai_services(freelancer_id -> freelancers, category_id -> ai_categories)`
   - `projects(client_id -> clients, category_id -> ai_categories)`
   - `project_requirements(project_id -> projects)`
   - `proposals(project_id -> projects, freelancer_id -> freelancers)`
   - `payments(assignment_id -> project_assignments, payer_client_id -> clients, payee_freelancer_id -> freelancers)`
   - `reviews(assignment_id -> project_assignments, reviewer_user_id -> users, reviewee_user_id -> users)`
   - `disputes(assignment_id -> project_assignments, raised_by_user_id -> users, handled_by_admin_id -> users)`
4. **M:N Associative Entities**:
   - `freelancer_skills(PK: freelancer_id, skill_id)` with `proficiency_level`, `years_experience`.
   - `project_required_skills(PK: project_id, skill_id)` with `required_level`.
5. **1:1 Assignment Resolution**: `project_assignments` maps accepted `proposal_id` (`UNIQUE FK`) to `project_id` (`UNIQUE FK`) and `freelancer_id` (`FK`).

---

## 4. Normalization up to 3NF
- **UNF → 1NF**: Repeating groups such as multiple freelancer skills (`"PyTorch, OpenCV"`), multiple required skills per project, and multiple project deliverables were eliminated by extracting atomic columns and dedicated tables (`freelancer_skills`, `project_required_skills`, `project_requirements`). Every column holds atomic scalar values and every table has a defined Primary Key.
- **1NF → 2NF**: For composite-key tables (`freelancer_skills` with PK `(freelancer_id, skill_id)` and `project_required_skills` with PK `(project_id, skill_id)`), non-key attributes (`proficiency_level`, `years_experience`, `required_level`) depend strictly on the **full** composite key. Skill names and descriptions depend only on `skill_id`, so they reside in `ai_skills`, preventing partial dependencies.
- **2NF → 3NF**: Transitive dependencies (`Non-Key A → Non-Key B`) were removed:
  - Category names/descriptions depend on `category_id`, not `skill_id`, `service_id`, or `project_id` → separated into `ai_categories`.
  - Organization name, industry, and country depend on `client_id`, not `project_id` → stored only in `clients`.
  - Email and role depend on `user_id`, not `freelancer_id` or `client_id` → stored only in `users`.
  - Thus every non-key attribute depends solely on *"the key, the whole key, and nothing but the key"*.

---

## 5. Data Dictionary Summary (15 Tables)

| Table | Primary Key | Foreign Keys | Key Constraints & Purpose |
|---|---|---|---|
| `users` | `user_id` | — | `email UNIQUE`, `role ENUM`, `account_status ENUM` |
| `freelancers` | `freelancer_id` | `user_id` | `hourly_rate > 0`, `avg_rating 0..5` |
| `clients` | `client_id` | `user_id` | `client_type ENUM`, `verified_status BOOLEAN` |
| `ai_categories` | `category_id` | — | `category_name UNIQUE` |
| `ai_skills` | `skill_id` | `category_id` | `skill_name UNIQUE` |
| `freelancer_skills` | `(freelancer_id, skill_id)` | `freelancer_id`, `skill_id` | `proficiency_level ENUM` |
| `ai_services` | `service_id` | `freelancer_id`, `category_id` | `base_price > 0`, `delivery_days >= 1` |
| `projects` | `project_id` | `client_id`, `category_id` | `budget_max >= budget_min > 0`, `project_status ENUM` |
| `project_required_skills` | `(project_id, skill_id)` | `project_id`, `skill_id` | `required_level ENUM` |
| `project_requirements` | `requirement_id` | `project_id` | `priority ENUM`, `is_met BOOLEAN` |
| `proposals` | `proposal_id` | `project_id`, `freelancer_id` | `UNIQUE(project_id, freelancer_id)`, `proposed_amount > 0` |
| `project_assignments` | `assignment_id` | `project_id`, `freelancer_id`, `proposal_id` | `progress_percent <= 100`, `due_date >= start_date` |
| `payments` | `payment_id` | `assignment_id`, `payer_client_id`, `payee_freelancer_id` | `transaction_ref UNIQUE`, `amount > 0` |
| `reviews` | `review_id` | `assignment_id`, `reviewer_user_id`, `reviewee_user_id` | `rating 1..5`, `UNIQUE(assignment_id, reviewer_user_id)` |
| `disputes` | `dispute_id` | `assignment_id`, `raised_by_user_id`, `handled_by_admin_id` | `dispute_status ENUM` |

---

## 6. Database Programmability Objects Implemented
- **User Defined Functions (3)**: `fn_calculate_platform_fee`, `fn_get_freelancer_avg_rating`, `fn_get_project_outstanding_balance`.
- **Triggers (5)**: `trg_after_assignment_insert`, `trg_before_assignment_update`, `trg_after_assignment_update`, `trg_before_payment_insert`, `trg_after_review_insert`.
- **Views (4)**: `vw_freelancer_project_summary`, `vw_client_project_summary`, `vw_project_payment_summary`, `vw_ai_category_report`.
- **Stored Procedures (4)**: `sp_register_project`, `sp_assign_freelancer_to_project`, `sp_retrieve_freelancers_by_skills`, `sp_generate_revenue_report`.

---

## 7. Critical Evaluation & Future Expansion
- **Strengths**: Strict 3NF relational integrity, atomic transactional assignment via stored procedures, automatic derived state synchronization through triggers/UDFs, role-based JWT security, and dedicated BI views for management.
- **Weaknesses**: Current payment records simulate escrow/card settlement without external payment webhooks; file artifacts (model weights, PDF datasets) are referenced via URLs rather than object storage.
- **Future Expansion**:
  - **Mobile Application Integration**: React Native / Flutter client consuming the existing Express REST API.
  - **Online Payment Gateway Integration**: Stripe Connect / PayPal escrow webhooks.
  - **Real-Time Communication**: WebSocket (Socket.io) project chat and live milestone notifications.
  - **AI Project Analytics & Automated Matching**: Embedding-based semantic matching between project descriptions and freelancer portfolios.
  - **External AI Service Integrations**: Hugging Face Hub, GitHub MLflow tracking links, and automated model evaluation sandboxes.
