# PlacementPro — Advanced Placement Management System

PlacementPro is a comprehensive, production-grade Career Services and Placement management platform built with a high-performance **React + Vite** frontend and a robust **Django REST Framework** backend.

## 🚀 Core Features

- **🎓 Student Dashboard**: Personal profile management, real-time job tracking, and professional resume builder.
- **🛠️ Admin Panel**: Complete control over job postings, student applications, and offer letter management.
- **📄 Resume Builder**: ATS-friendly resume generation with real-time preview, import from profile, and export to PDF/DOCX.
- **🔍 Global Search**: Instant, deep search across jobs, applications, and student profiles.
- **📊 ATS Analyzer**: Automated evaluation of resumes against job descriptions (AI-driven).
- **🔔 Real-time Notifications**: Instant updates on application status changes and new opportunities.
- **🌗 Dark Mode**: Premium, eye-friendly design system with seamless theme switching.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18+ with Vite
- **Styling**: Tailwind CSS v4 (Modern Design System)
- **Animations**: Framer Motion
- **State Management**: React Context & Hooks
- **Icons**: Lucide React

### Backend
- **Framework**: Django 4.2+
- **API**: Django REST Framework
- **Database**: SQLite (Development) / PostgreSQL (Production ready)
- **Auth**: JWT (JSON Web Tokens)
- **Storage**: Media files for Resumes and Offer Letters

## 📦 Project Structure

```bash
placement-project1/
├── placement-ats-dashboard/  # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page-level components
│   │   └── context/          # Global state (Auth, Theme)
├── backend/                  # Backend (Django REST Framework)
│   ├── students/             # Student profiles & applications
│   ├── jobs/                 # Job management logic
│   ├── core/                 # Project configuration
│   └── notifications/        # Notification service
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)

### Backend Setup
1. Navigate to `backend/`
2. Create a virtual environment: `python -m venv venv`
3. Activate it: `venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`
5. Run migrations: `python manage.py migrate`
6. Start server: `python manage.py runserver`

### Frontend Setup
1. Navigate to `placement-ats-dashboard/`
2. Install dependencies: `npm install`
3. Start dev server: `npm run dev`

---
Developed as a production-level ATS and Placement solution.
