import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";

import DashboardPage from "./pages/DashboardPage";
import ResumeAnalyzerPage from "./pages/ResumeAnalyzerPage";
import ApplicationTrackerPage from "./pages/ApplicationTrackerPage";
import InternshipFinderPage from "./pages/InternshipFinderPage";
import InterviewPrepPage from "./pages/InterviewPrepPage";
import CodingTrackerPage from "./pages/CodingTrackerPage";
import SkillRoadmapPage from "./pages/SkillRoadmapPage";
import MentorChatPage from "./pages/MentorChatPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      {/* Protected app shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/resumes" element={<ResumeAnalyzerPage />} />
          <Route path="/applications" element={<ApplicationTrackerPage />} />
          <Route path="/internships" element={<InternshipFinderPage />} />
          <Route path="/interview-prep" element={<InterviewPrepPage />} />
          <Route path="/coding-tracker" element={<CodingTrackerPage />} />
          <Route path="/roadmap" element={<SkillRoadmapPage />} />
          <Route path="/mentor" element={<MentorChatPage />} />
        </Route>
      </Route>

      {/* Admin-only */}
      <Route element={<ProtectedRoute adminOnly />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
