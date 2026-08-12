import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../../store/authSlice'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff, Mail, Lock } from 'lucide-react'
import './AuthPage.css'

const ROLES = ['student', 'faculty', 'admin', 'recruiter']

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm] = useState({ email: '', password: '', role: 'student' })
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(login({ email: form.email, password: form.password }))
    if (login.fulfilled.match(result)) {
      const role = result.payload.user.role
      toast.success(`Welcome back!`)
      navigate(`/${role}/dashboard`, { replace: true })
    } else {
      toast.error(result.payload || 'Login failed')
    }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-card animate-fade-in">
        <div className="auth-logo">
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Login to your placement dashboard</p>

        {/* Role selector */}
        <div className="role-tabs">
          {ROLES.map(r => (
            <button key={r} className={`role-tab ${form.role === r ? 'active' : ''}`}
              onClick={() => setForm({ ...form, role: r })} type="button">
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Email</label>
            <div className="input-icon-wrap">
              <Mail size={15} className="input-icon" />
              <input id="login-email" type="email" placeholder="you@college.edu"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="input-icon-wrap">
              <Lock size={15} className="input-icon" />
              <input id="login-password" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div className="auth-options">
            <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  )
}
