# 🚀 DrugTrek — Project Setup & Execution Guide (READY)

> **⚠️ IMPORTANT NOTICE: `node_modules` ARE NOT INCLUDED IN THIS ZIP FOLDER**  
> To keep the project zip download fast and lightweight, the `node_modules` folders have been excluded.  
> **Before running the project, you MUST install dependencies for both the Backend and Frontend.**  
> Follow the simple, step-by-step instructions below to initialize and launch the application.

---

## 📋 System Prerequisites

Before starting, ensure you have the following software installed on your machine:

| Requirement | Minimum Version | Recommended Version | Download Link |
| :--- | :--- | :--- | :--- |
| **Node.js** | v18.x | **v20.x or v22.x** | [nodejs.org](https://nodejs.org/) |
| **npm** | v9.x | **v10.x** (comes with Node.js) | Installed automatically with Node |
| **PostgreSQL** | v14.x | **v15.x or v16.x** | [postgresql.org/download](https://www.postgresql.org/download/) |
| **Web Browser** | Any modern browser | Google Chrome, Edge, Brave, or Firefox | WebGL & Web Audio enabled |

*Verify Node and npm in your terminal:*
```bash
node -v
npm -v
```

---

## 📁 Project Directory Structure

```text
DRUG PATH VISUALIZER /
├── backend/                  <-- Node.js + Express + TypeScript REST API
│   ├── src/                  <-- Controllers, routes, services, database config
│   ├── package.json          <-- Backend dependencies & scripts
│   └── .env.example          <-- Backend environment configuration template
├── frontend/                 <-- React 18 + Vite + Three.js / React Three Fiber UI
│   ├── src/                  <-- 3D canvas, components, pages, styles
│   ├── package.json          <-- Frontend dependencies & scripts
│   └── .env.example          <-- Frontend environment configuration template
├── READY.md                  <-- This guide!
└── README.md                 <-- Full architecture & clinical specifications
```

---

## 🛠️ Step-by-Step Setup & Execution

### STEP 1: Extract the Zip Folder
Extract the zip file to any directory on your computer (e.g., `D:\PROJECTS\DRUG PATH VISUALIZER` or `C:\Users\YourName\DrugTrek`).

---

### STEP 2: PostgreSQL Database Setup
1. Ensure your PostgreSQL service is running on your machine (default port: `5432`).
2. Open **pgAdmin** or your terminal (`psql -U postgres`) and create a new database:
   ```sql
   CREATE DATABASE drug_visualizer_dev;
   ```
3. Open the `backend/` folder and create your `.env` configuration file:
   - **Windows (PowerShell):**
     ```powershell
     cd backend
     Copy-Item .env.example .env
     ```
   - **macOS / Linux:**
     ```bash
     cd backend
     cp .env.example .env
     ```
4. Open `backend/.env` in any text editor (like VS Code or Notepad) and update your database credentials:
   ```env
   PORT=3000
   NODE_ENV="development"
   CORS_ORIGIN="http://localhost:5173,http://localhost:5174"
   API_PREFIX="/api/v1"

   DB_HOST="localhost"
   DB_PORT=5432
   DB_NAME="drug_visualizer_dev"
   DB_USER="postgres"
   DB_PASSWORD="your_postgres_password"

   DATABASE_URL="postgresql://postgres:your_postgres_password@localhost:5432/drug_visualizer_dev"
   JWT_SECRET="super-secret-jwt-key-min-32-characters-long"
   ```
   *(Replace `your_postgres_password` with your actual local PostgreSQL password).*

5. **Initialize Database Data (Choose Option A or Option B):**

   * **Option A: Instant Import from Database Export (`database_export.sql`) [RECOMMENDED]**  
     The complete database dump containing all schemas, tables, constraints, and seed data is already exported in the zip folder:
     ```bash
     # From the project root in terminal / cmd:
     psql -U postgres -d drug_visualizer_dev -f database_export.sql
     ```
     *(Or open `database_export.sql` in pgAdmin Query Tool and press Execute / F5).*

   * **Option B: Run Automated Migrations & Seeders via npm:**
     ```bash
     cd backend
     npm run migrate:up
     npm run db:seed
     ```

---

### STEP 3: Backend Installation & Launch

1. Open a **Terminal / Command Prompt** in the project root:
   ```bash
   cd backend
   ```

2. **Install all Backend dependencies** (creates the backend `node_modules`):
   ```bash
   npm install
   ```

3. **Verify the database connection:**
   ```bash
   npm run db:check
   ```
   *(You should see: `✅ Database connection successful`)*

4. **Run database migrations** (creates all 15 public relational tables):
   ```bash
   npm run migrate:up
   ```

5. **Seed the database** (loads the 4 medicines, 27 pathway stations, 23 transitions, and 4 quizzes):
   ```bash
   npm run db:seed
   ```

6. **Start the Backend Server:**
   - **For Development (with hot-reload):**
     ```bash
     npm run dev
     ```
   - **For Production Mode:**
     ```bash
     npm run build
     npm start
     ```

7. **Verify Backend is running:**
   Open your browser and visit:  
   👉 **`http://localhost:3000/api/v1/health`**  
   *(Expected response: `{"success":true,"data":{"status":"healthy",...}}`)*

---

### STEP 4: Frontend Installation & Launch

1. Open a **NEW (SECOND) Terminal window** (keep the backend terminal running!).
2. Navigate to the `frontend/` folder:
   ```bash
   cd frontend
   ```

3. **Install all Frontend dependencies** (creates the frontend `node_modules`):
   ```bash
   npm install
   ```

4. *(Optional)* Configure frontend environment variables:
   - Create a `.env` file inside `frontend/`:
     ```env
     VITE_API_BASE_URL="http://localhost:3000/api/v1"
     VITE_ENABLE_MOCK_FALLBACK="false"
     ```

5. **Start the Frontend Development Server:**
   ```bash
   npm run dev
   ```

6. **Open the Application in your browser:**
   Open your browser and navigate to:  
   👉 **`http://localhost:5173`**

🎉 **That's it! DrugTrek is now fully running on your local machine!**

---

## 🧭 Navigation & Features Quick Reference

Once the app opens on `http://localhost:5173`:

- **Home Page (`/`):** Hero launchpad with interactive didactic notices.
- **Explore Medicine Journey (`/explore`):**
  - Choose from the 4 medicines: **Ibuprofen**, **Amoxicillin**, **Ambroxol**, or **Insulin**.
  - Interactive 3D human body model with clickable organ waypoints.
  - **Before Food vs. After Food** toggle to observe real-time pharmacokinetic gastric delays.
- **Learn Guides (`/learn`):** Comprehensive clinical organ guides, pH values, and bioavailability stats.
- **Quiz & Checkpoints (`/quiz`):** Take diagnostic pathway quizzes with real-time server-side grading.
- **Progress Tracking (`/progress`):** Track your completed stations, quiz attempts, and scores.
- **Admin Portal (`/admin` or `/admin/content`):**
  - Manage station descriptions, transition durations, and question bank review flags.
  - Sign in via `/admin/login`.

---

## 🧪 Optional: Running Tests & Integrity Audits

To verify system integrity and benchmark status, run any of these commands from the `backend/` folder:

```bash
cd backend

# Run schema relational checks (12/12)
npm run db:test

# Run food condition variations check (13/13)
npm run db:test:variations

# Run API endpoint contract tests (10/10)
npm run test:api

# Run quiz progress & answer confidentiality tests (11/11)
npm run db:test:quiz
```

---

## ❓ Common Troubleshooting & FAQs

### 1. Error: `Cannot find module '...'` or `'vite' is not recognized`
- **Cause:** Dependencies were not installed.
- **Fix:** Make sure you ran `npm install` inside **both** the `backend/` and `frontend/` folders.

### 2. Error: `ECONNREFUSED 127.0.0.1:5432`
- **Cause:** PostgreSQL is either stopped or not running on port 5432.
- **Fix:**
  - On Windows: Press `Win + R`, type `services.msc`, find `postgresql-x64-XX`, and click **Start**.
  - On macOS: Run `brew services start postgresql`.
  - On Linux: Run `sudo systemctl start postgresql`.

### 3. Error: `password authentication failed for user "postgres"`
- **Cause:** The password in `backend/.env` does not match your PostgreSQL installation password.
- **Fix:** Open `backend/.env` and update `DB_PASSWORD` and the password inside `DATABASE_URL` with your actual password.

### 4. Error: `Port 3000 or 5173 is already in use`
- **Fix:** Close any other active applications using those ports, or kill existing Node processes:
  - **Windows:** `Get-Process node | Stop-Process`
  - **macOS / Linux:** `killall node`

### 5. Frontend shows network error or blank data:
- **Fix:** Ensure the Backend server is running in its own terminal on `http://localhost:3000` before loading the frontend.

