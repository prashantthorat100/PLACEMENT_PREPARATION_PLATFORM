import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../../store/authSlice'
import toast from 'react-hot-toast'
import { Zap, User, Mail, Lock, Eye, EyeOff } from 'lucide-react'
import './AuthPage.css'

const BRANCHES = ['CSE','IT','ECE','EEE','ME','CE','AIDS','AIML','DS','Cyber','Cloud','Other']

export default function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading, error } = useSelector(s => s.auth)
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'student', branch:'CSE', year:'3', college:'' })
  const [showPass, setShowPass] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(register(form))
    if (register.fulfilled.match(result)) {
      const { userId, devOtp, message } = result.payload
      toast.success(devOtp ? `Dev OTP: ${devOtp}` : 'Registered! Check your email for OTP.', { duration: 8000 })
      navigate('/verify-otp', { state: { userId, email: form.email, devOtp } })
    } else {
      toast.error(result.payload || 'Registration failed')
    }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-card animate-fade-in" style={{ maxWidth: 500 }}>
        <div className="auth-logo">
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join thousands of students getting placed</p>

        <div className="role-tabs">
          {['student','faculty','recruiter'].map(r => (
            <button key={r} type="button" className={`role-tab ${form.role===r?'active':''}`} onClick={() => set('role',r)}>
              {r.charAt(0).toUpperCase()+r.slice(1)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-grid">
            <div className="form-group full-width">
              <label htmlFor="reg-name">Full Name</label>
              <div className="input-icon-wrap">
                <User size={15} className="input-icon" />
                <input id="reg-name" type="text" placeholder="Prashant Thorat"
                  value={form.name} onChange={e => set('name', e.target.value)} required style={{paddingLeft:'2.2rem'}}/>
              </div>
            </div>
            <div className="form-group full-width">
              <label htmlFor="reg-email">College Email</label>
              <div className="input-icon-wrap">
                <Mail size={15} className="input-icon" />
                <input id="reg-email" type="email" placeholder="roll@college.edu"
                  value={form.email} onChange={e => set('email', e.target.value)} required style={{paddingLeft:'2.2rem'}}/>
              </div>
            </div>
            <div className="form-group full-width">
              <label htmlFor="reg-college">College Name</label>
              <input id="reg-college" type="text" placeholder="MIT College of Engineering"
                value={form.college} onChange={e => set('college', e.target.value)} />
            </div>
            {form.role === 'student' && <>
              <div className="form-group">
                <label htmlFor="reg-branch">Branch</label>
                <select id="reg-branch" value={form.branch} onChange={e => set('branch', e.target.value)}>
                  {BRANCHES.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="reg-year">Year</label>
                <select id="reg-year" value={form.year} onChange={e => set('year', e.target.value)}>
                  {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                </select>
              </div>
            </>}
            <div className="form-group full-width">
              <label htmlFor="reg-password">Password</label>
              <div className="input-icon-wrap">
                <Lock size={15} className="input-icon" />
                <input id="reg-password" type={showPass ? 'text' : 'password'} placeholder="Min 8 characters"
                  value={form.password} onChange={e => set('password', e.target.value)} required minLength={8} style={{paddingLeft:'2.2rem'}}/>
                <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
          </div>
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>
        <p className="auth-switch">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  )
}
