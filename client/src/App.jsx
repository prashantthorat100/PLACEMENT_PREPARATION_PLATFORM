import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { getMe, logout } from './store/authSlice'
import { setUnauthorizedHandler } from './services/api'

// Auth pages
import LandingPage from './pages/auth/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import OTPPage from './pages/auth/OTPPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

// Student pages
import StudentLayout from './layouts/StudentLayout'
import DashboardPage from './pages/student/DashboardPage'
import ProfilePage from './pages/student/ProfilePage'
import ResumeBuilderPage from './pages/student/ResumeBuilderPage'
import RoadmapPage from './pages/student/RoadmapPage'
import CodingPage from './pages/student/CodingPage'
import ProblemDetailPage from './pages/student/ProblemDetailPage'
import AptitudePage from './pages/student/AptitudePage'
import MockInterviewPage from './pages/student/MockInterviewPage'
import CompaniesPage from './pages/student/CompaniesPage'
import CompanyDetailPage from './pages/student/CompanyDetailPage'
import ApplicationTrackerPage from './pages/student/ApplicationTrackerPage'
import ResourcesPage from './pages/student/ResourcesPage'
import CalendarPage from './pages/student/CalendarPage'
import LeaderboardPage from './pages/student/LeaderboardPage'
import AchievementsPage from './pages/student/AchievementsPage'
import SettingsPage from './pages/student/SettingsPage'
import AIAssistantPage from './pages/student/AIAssistantPage'
import TodoPage from './pages/student/TodoPage'

// Admin
import AdminLayout from './layouts/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminStudents from './pages/admin/AdminStudents'
import AdminCompanies from './pages/admin/AdminCompanies'
import AdminAnalytics from './pages/admin/AdminAnalytics'

// Faculty
import FacultyLayout from './layouts/FacultyLayout'
import FacultyDashboard from './pages/faculty/FacultyDashboard'

// Recruiter
import RecruiterLayout from './layouts/RecruiterLayout'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'

const ProtectedRoute = ({ children, roles }) => {
  const { user, token, loading, sessionError } = useSelector(s => s.auth)
  if (!token) return <Navigate to="/login" replace />
  // While user session is being restored after a page refresh, show nothing
  if (!user && loading) return null
  if (!user && sessionError) return <SessionRestoreError />
  // If loading is done and still no user, token is invalid — redirect to login
  if (!user && !loading) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

const SessionRestoreError = () => {
  const dispatch = useDispatch()

  return (
    <div className="auth-card animate-fade-in">
      <h1 className="auth-title">Session temporarily unavailable</h1>
      <p className="auth-subtitle">Your login is still saved. Try restoring your session again.</p>
      <button type="button" className="btn btn-primary auth-btn" onClick={() => dispatch(getMe())}>
        Try again
      </button>
    </div>
  )
}

const GuestRoute = ({ children }) => {
  const { user, token, loading, sessionError } = useSelector(s => s.auth)

  if (token && loading && !user) return null
  if (user) return <Navigate to={`/${user.role}/dashboard`} replace />
  if (token && sessionError) return <SessionRestoreError />
  return children
}

const AuthInterceptorBridge = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  useEffect(() => (
    setUnauthorizedHandler(() => {
      dispatch(logout())
      navigate('/login', { replace: true })
    })
  ), [dispatch, navigate])

  return null
}

export default function App() {
  const dispatch = useDispatch()
  const token = useSelector(s => s.auth.token)

  useEffect(() => {
    // Restore user from token on every app load / refresh
    if (token) {
      dispatch(getMe())
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <BrowserRouter>
      <AuthInterceptorBridge />
      <Toaster position="top-right" toastOptions={{ style: { background: 'var(--card)', color: 'var(--text)', border: '1px solid rgba(255,255,255,0.07)' } }} />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
        <Route path="/verify-otp" element={<GuestRoute><OTPPage /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute><ForgotPasswordPage /></GuestRoute>} />
        <Route path="/reset-password/:token" element={<GuestRoute><ResetPasswordPage /></GuestRoute>} />

        {/* Student */}
        <Route path="/student" element={<ProtectedRoute roles={['student']}><StudentLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="resume" element={<ResumeBuilderPage />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="coding" element={<CodingPage />} />
          <Route path="coding/:slug" element={<ProblemDetailPage />} />
          <Route path="aptitude" element={<AptitudePage />} />
          <Route path="mock-interview" element={<MockInterviewPage />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:id" element={<CompanyDetailPage />} />
          <Route path="tracker" element={<ApplicationTrackerPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="achievements" element={<AchievementsPage />} />
          <Route path="ai-assistant" element={<AIAssistantPage />} />
          <Route path="todos" element={<TodoPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="companies" element={<AdminCompanies />} />
          <Route path="analytics" element={<AdminAnalytics />} />
        </Route>

        {/* Faculty */}
        <Route path="/faculty" element={<ProtectedRoute roles={['faculty']}><FacultyLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<FacultyDashboard />} />
        </Route>

        {/* Recruiter */}
        <Route path="/recruiter" element={<ProtectedRoute roles={['recruiter']}><RecruiterLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<RecruiterDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
