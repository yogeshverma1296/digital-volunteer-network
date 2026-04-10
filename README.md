# 🌍 Digital Volunteer Network — Full Stack Web App

A complete full-stack web application built with **Node.js**, **Express.js**, **React.js**, and **MySQL (XAMPP)**.

---

## 🏗️ Project Structure

```
digital-volunteer-network/
├── database.sql              ← Import this into phpMyAdmin
├── server/                   ← Node.js + Express backend
│   ├── index.js
│   ├── db.js
│   ├── .env
│   ├── package.json
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       ├── auth.js
│       ├── volunteers.js
│       └── tasks.js
└── client/                   ← React.js frontend
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js / App.css
        ├── index.js
        ├── context/
        │   └── AuthContext.js
        ├── pages/
        │   ├── HomePage.js / HomePage.css
        │   ├── LoginPage.js
        │   ├── SignupPage.js
        │   ├── Dashboard.js / Dashboard.css
        │   └── AuthPages.css
        └── components/
            ├── DashboardHome.js
            ├── VolunteersPage.js
            ├── TasksPage.js
            └── AssignTaskModal.js
```

---

## ⚙️ Setup Instructions

### Step 1 — Start XAMPP
1. Open XAMPP Control Panel
2. Start **Apache** and **MySQL**
3. Open phpMyAdmin at `http://localhost/phpmyadmin`

### Step 2 — Import Database
1. In phpMyAdmin, click **"New"** to create a database
2. Or directly go to **Import** tab
3. Import the `database.sql` file from the project root
4. The database `volunteer_network` will be created with all tables + sample data

### Step 3 — Configure Backend
1. Navigate to `server/` folder
2. Open `.env` and verify/update:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=          ← leave empty if XAMPP default
DB_NAME=volunteer_network
JWT_SECRET=volunteer_network_super_secret_key_2024
PORT=5000
```

### Step 4 — Install & Run Backend
```bash
cd server
npm install
npm run dev       # with nodemon (auto-restart)
# OR
npm start         # without auto-restart
```
✅ Server runs at: `http://localhost:5000`

### Step 5 — Install & Run Frontend
Open a **new terminal**:
```bash
cd client
npm install
npm start
```
✅ App runs at: `http://localhost:3000`

---

## 🔑 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@volunteer.net | password |
| Sample Volunteer | priya@example.com | password |

---

## 🗺️ Application Routes

| URL | Description |
|-----|-------------|
| `/` | Homepage (Navbar, Hero, About, Causes, FAQ, etc.) |
| `/signup` | Volunteer registration form |
| `/login` | Admin login page |
| `/dashboard` | Overview with stats (admin only) |
| `/dashboard/volunteers` | Manage all volunteers |
| `/dashboard/tasks` | View & manage all tasks |

---

## 🛠️ API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/signup` | Volunteer registration |

### Volunteers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/volunteers` | Get all volunteers |
| PATCH | `/api/volunteers/:id/status` | Update volunteer status |
| DELETE | `/api/volunteers/:id` | Delete volunteer |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create/assign task |
| PATCH | `/api/tasks/:id/status` | Update task status |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats/dashboard` | Get dashboard stats |

---

## ✨ Features

- **Homepage** — Navbar, Hero section, Stats, About, 6 Cause areas, How It Works, Testimonials, FAQ, CTA Banner, Footer
- **Volunteer Signup** — Full registration with skills selection
- **Admin Login** — JWT-secured login → Dashboard
- **Dashboard** — Live stats, recent tasks & volunteers overview
- **Volunteer Management** — View, filter, search, update status, delete
- **Task Management** — Assign tasks with priority, category, due date; filter, update status, delete
- **Assign Task Modal** — Assign from dashboard or directly from volunteer row

---

## 🧰 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MySQL via XAMPP |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Styling | Custom CSS with CSS Variables, Google Fonts |
