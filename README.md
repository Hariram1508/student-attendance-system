# 🎓 Student Attendance System

![Features](docs/features.png)

Stack: **React + Tailwind CSS (Vite)**, **Node.js + Express**, **MongoDB (Mongoose)**

## Features
- Dashboard: total students, present / late / absent today, low-attendance alerts (<75%)
- Students: add, search by name or roll no, delete (with attendance history)
- Mark Attendance: pick class and date, mark P / L / A, "All Present" shortcut, save in one click
- Reports: per-student attendance percentage for any date range, color-coded
- CSV export for Excel

## Project Structure
```
student-attendance-system/
├── docs/features.png   → feature image
├── server/             → Express API
│   ├── models/         (Student, Attendance)
│   ├── controllers/    (student, attendance logic)
│   └── routes/
└── client/             → React + Tailwind frontend
    └── src/pages/      (Dashboard, Students, MarkAttendance, Reports)
```

## 1. Local Setup

### Prerequisites
- Node.js 18+ (https://nodejs.org)
- MongoDB locally OR free MongoDB Atlas account

### Backend
```bash
cd server
cp .env.example .env        # Windows: copy .env.example .env
npm install
npm run dev                 # http://localhost:5000
```
Check: http://localhost:5000/api/health

### Frontend
```bash
cd client
cp .env.example .env.local  # Windows: copy .env.example .env.local
npm install
npm run dev                 # http://localhost:5173
```

## 2. API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/students?search=&className= | List/search students |
| POST | /api/students | Add student |
| PUT | /api/students/:id | Update student |
| DELETE | /api/students/:id | Delete student + history |
| GET | /api/attendance?date=&className= | Roster with status for a date |
| POST | /api/attendance/mark | Save attendance `{date, records:[{student,status}]}` |
| GET | /api/attendance/report?className=&from=&to= | Attendance % per student |
| GET | /api/attendance/stats?date= | Dashboard stats + low attendance |

## 3. Deployment

### Step A: MongoDB Atlas
1. cloud.mongodb.com → create free **M0** cluster
2. **Database Access** → add user (username + password)
3. **Network Access** → add IP `0.0.0.0/0`
4. **Connect** → Drivers → copy string, e.g.
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/attendance_db`

### Step B: Push to GitHub
```bash
cd student-attendance-system
git init
git add .
git commit -m "Student Attendance System"
git branch -M main
git remote add origin https://github.com/<your-username>/student-attendance-system.git
git push -u origin main
```

### Step C: Backend on Render
1. render.com → **New +** → **Web Service** → select repo
2. Root Directory: `server` · Build: `npm install` · Start: `npm start`
3. Environment variables:
   - `MONGO_URI` = Atlas connection string
   - `CLIENT_URL` = Vercel URL (add after Step D, then redeploy)
   - `NODE_ENV` = `production`
4. Test: `https://your-api.onrender.com/api/health`

### Step D: Frontend on Vercel
1. vercel.com → **Add New → Project** → import repo
2. Root Directory: `client` · Framework: Vite · Output: `dist`
3. Environment variable: `VITE_API_URL` = `https://your-api.onrender.com/api`
4. Deploy, then copy the Vercel URL into Render's `CLIENT_URL`.

> Render free tier sleeps when idle, so the first request may take ~30 seconds.

## 4. Ideas to Extend (for resume/interview)
- Login for teachers (JWT, roles: admin / teacher)
- SMS/email alert to parents for absent students
- Subject-wise attendance
- Attendance calendar view per student
