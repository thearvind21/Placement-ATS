import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import Login from './pages/public/Login';
import Register from './pages/public/Register';

// Dashboard Pages
import DashboardHome from './pages/dashboard/DashboardHome';
import Jobs from './pages/jobs/Jobs';
import Applications from './pages/Applications';
import ATSAnalyzer from './pages/ATSAnalyzer';
import Profile from './pages/Profile';
import ResumeBuilder from './pages/resume/ResumeBuilder';
import MockInterviews from './pages/MockInterviews';
import InterviewPractice from './pages/InterviewPractice';
import Settings from './pages/dashboard/Settings';
// Admin Pages
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageJobs from './pages/admin/ManageJobs';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSettings from './pages/admin/AdminSettings';
import AdminPostJob from './pages/admin/AdminPostJob';
import AdminCompanies from './pages/admin/AdminCompanies';
import AdminApplications from './pages/admin/AdminApplications';
import AdminReports from './pages/admin/AdminReports';

import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Dashboard Routes (Student) */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<DashboardHome />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="applications" element={<Applications />} />
            <Route path="ats" element={<ATSAnalyzer />} />
            <Route path="profile" element={<Profile />} />
            <Route path="resume" element={<ResumeBuilder />} />
            <Route path="interviews" element={<MockInterviews />} />
            <Route path="interviews/practice" element={<InterviewPractice />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<ManageStudents />} />
            <Route path="companies" element={<AdminCompanies />} />
            <Route path="jobs" element={<ManageJobs />} />
            <Route path="jobs/new" element={<AdminPostJob />} />
            <Route path="jobs/:id/edit" element={<AdminPostJob />} />
            <Route path="applications" element={<AdminApplications />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Route>

        {/* Redirect unknown routes to Home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}

export default App;
