import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/authSlice'
import {
  LayoutDashboard, User, FileText, Map, Code2, Brain,
  Video, Building2, Kanban, BookOpen, Calendar,
  Trophy, Star, Settings, Bot, LogOut, Zap, ListTodo
} from 'lucide-react'
import './Sidebar.css'



const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard',   to: '/student/dashboard' },
  { icon: User,            label: 'Profile',      to: '/student/profile' },
  { icon: FileText,        label: 'Resume',       to: '/student/resume' },
  { icon: Map,             label: 'Roadmap',      to: '/student/roadmap' },
  { icon: Code2,           label: 'Coding',       to: '/student/coding' },
  { icon: Brain,           label: 'Aptitude',     to: '/student/aptitude' },
  { icon: Video,           label: 'Mock Interview',to: '/student/mock-interview' },
  { icon: Building2,       label: 'Companies',    to: '/student/companies' },
  { icon: Kanban,          label: 'Tracker',      to: '/student/tracker' },
  { icon: ListTodo,        label: 'Task List',    to: '/student/todos' },
  { icon: BookOpen,        label: 'Resources',    to: '/student/resources' },
  { icon: Calendar,        label: 'Calendar',     to: '/student/calendar' },
  { icon: Trophy,          label: 'Leaderboard',  to: '/student/leaderboard' },
  { icon: Star,            label: 'Achievements', to: '/student/achievements' },
  { icon: Bot,             label: 'AI Assistant', to: '/student/ai-assistant' },
  { icon: Settings,        label: 'Settings',     to: '/student/settings' },
]

export default function Sidebar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector(s => s.auth)
  const { profile } = useSelector(s => s.student)

  const handleLogout = () => { dispatch(logout()); navigate('/') }

  return (
    <aside className="sidebar-container">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon"><Zap size={20} /></div>
        <span className="logo-text">PlaceMax</span>
      </div>

      {/* User Info */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.avatar
            ? <img src={user.avatar} alt={user?.name} className="avatar avatar-md" />
            : <div className="avatar-placeholder">{user?.name?.[0]?.toUpperCase()}</div>
          }
          <div className="online-dot" />
        </div>
        <div className="user-info">
          <p className="user-name">{user?.name || 'Student'}</p>
          <p className="user-role">{profile?.branch || 'B.Tech'} • Y{profile?.year || 3}</p>
        </div>
      </div>

      {/* Progress */}
      {profile && (
        <div className="sidebar-progress">
          <div className="progress-label">
            <span>Profile</span>
            <span>{profile.profileCompletion || 0}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${profile.profileCompletion || 0}%` }} />
          </div>
        </div>
      )}

      <div className="sidebar-divider" />

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map(({ icon: Icon, label, to }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <button className="sidebar-logout" onClick={handleLogout}>
        <LogOut size={16} />
        <span>Logout</span>
      </button>
    </aside>
  )
}
