# CampusConnect

Campus resource booking and request tracking system for university students and admins.

## Problem
Students have no single place to see which campus resources (labs, classrooms, equipment) are free, so booking is done on paper or by asking staff. Campus problems like a broken fan or weak Wi-Fi are reported by word of mouth and nobody can track them.

## Key Features
- Register, login and logout (JWT authentication)
- Student and admin roles with protected pages and API routes
- Search and filter resources by name and category
- Book a resource for a time slot, with double booking check
- Cancel bookings and view booking status
- Report campus problems and track status (Pending, In Progress, Resolved)
- Admin panel: approve or reject bookings, update request status, add, edit and delete resources

## Tech Stack
- Frontend: React (Vite), Tailwind CSS
- Backend: Node.js, Express.js
- Database: MySQL
- Authentication: JWT, bcrypt

## Database Entities
users, categories, resources, bookings, requests

## Setup
1. Import `database.sql` into MySQL.
2. In the `backend` folder, copy `.env.example` to `.env` and fill in your MySQL password.
3. Backend: `cd backend`, `npm install`, `node server.js` (runs on port 5000)
4. Frontend: `cd frontend`, `npm install`, `npm run dev`
5. Open http://localhost:5173

## Team
- Abdul Gaffar Shafayet (C251041)

Supervisor: Timam bin Saif Tahmid
