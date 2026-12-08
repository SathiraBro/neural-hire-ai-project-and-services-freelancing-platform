# NeuralHire — AI Projects and Services Freelancing Platform

Full-stack **React.js + Express.js + MySQL 8.0** application developed for **PUSL2019 (Information Management & Retrieval)**.

## Architecture & Tech Stack
- **Database**: MySQL 8.0 (`InnoDB`, 3NF normalized across 15 tables, constraints, 5 triggers, 3 UDFs, 4 views, 4 stored procedures, and >= 10 meaningful sample records per table).
- **Backend**: Node.js + Express.js REST API (`mysql2`, `jsonwebtoken`, `bcryptjs`, `cors`, `dotenv`).
- **Frontend**: React 18 + Vite + React Router + Lucide Icons.

## Project Structure
```text
├── database/
│   ├── 01_schema.sql         # DDL, UDFs, Triggers, Views, Stored Procedures
│   ├── 02_seed.sql           # >= 10 realistic sample rows per table
│   └── full_database.sql     # Combined one-shot import script
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/db.js
│       ├── middleware/auth.js
│       ├── routes/           # 13 modular API route files
│       ├── scripts/setupDb.js
│       └── server.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── api/client.js
│       ├── components/
│       ├── context/AuthContext.jsx
│       └── pages/
└── docs/
    └── REPORT_DATA.md        # ER Diagram, Mapping, 3NF, Data Dictionary, Evaluation
```

## Setup Instructions

### 1. Configure Environment & Initialize MySQL Database
1. Copy `backend/.env.example` to `backend/.env` and set your MySQL `DB_USER` and `DB_PASSWORD`.
2. Initialize and seed the database (either option works):
   - **Option A (Node script)**:
     ```powershell
     cd backend
     npm.cmd install
     npm.cmd run setup-db
     ```
   - **Option B (MySQL Workbench / CLI)**:
     Import `database/full_database.sql` directly into MySQL 8.0.

### 2. Start Backend API
```powershell
cd backend
npm.cmd start
```
API runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Start React Frontend
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```
Frontend runs on `http://localhost:5173` (proxied to `/api`).

## Demo Accounts (Password: `Password123!`)
- **Freelancer**: `kavindu.perera@aifreelance.io` / `amaya.silva@aifreelance.io`
- **Client**: `client@medvision.ai` / `cto@finpulse.co.uk`
- **Admin**: `admin@aifreelance.io`
- **Manager**: `manager@aifreelance.io`
