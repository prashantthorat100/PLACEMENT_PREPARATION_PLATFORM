import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login, clearError } from '../../store/authSlice'
import toast from 'react-hot-toast'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import './AuthPage.css'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    dispatch(clearError())
    const result = await dispatch(login({ email: form.email, password: form.password }))
    if (login.fulfilled.match(result)) {
      const role = result.payload.user.role
      toast.success('Welcome back!')
      navigate(`/${role}/dashboard`)
    } else {
      toast.error(result.payload || 'Login failed')
    }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-shell animate-fade-in">
        <aside className="auth-panel">
          <div className="auth-logo">
            <div className="logo-icon"><Zap size={18} /></div>
            <span>PlaceMax</span>
          </div>
          <div className="auth-panel-content">
            <p className="auth-kicker"><Sparkles size={14} /> Placement prep hub</p>
            <h2>Pick up exactly where you left off.</h2>
            <p>
              Track applications, continue coding practice, refine your resume,
              and stay ready for every placement opportunity.
            </p>
          </div>
          <div className="auth-proof">
            <ShieldCheck size={17} />
            <span>Secure student dashboard access</span>
          </div>
        </aside>

        <div className="auth-card">
          <div className="auth-card-logo">
            <div className="logo-icon"><Zap size={18} /></div>
            <span>PlaceMax</span>
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to continue your placement journey.</p>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="login-email">Email address</label>
              <div className="input-icon-wrap">
                <Mail size={15} className="input-icon" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@college.edu"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="input-icon-wrap">
                <Lock size={15} className="input-icon" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="toggle-pass"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div className="auth-options">
              <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
            </div>
            {error && <p className="form-error">{error}</p>}
            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? <span className="spinner" /> : <>Login <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="auth-switch">
            New to PlaceMax? <Link to="/register">Create a student account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
