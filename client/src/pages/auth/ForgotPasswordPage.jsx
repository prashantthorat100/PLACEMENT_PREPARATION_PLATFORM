import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Zap, Mail, ArrowLeft } from 'lucide-react'
import api from '../../services/api'
import './AuthPage.css'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      setSent(true); toast.success('Reset link sent!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-card animate-fade-in" style={{ textAlign: 'center' }}>
        <div className="auth-logo" style={{ justifyContent: 'center' }}>
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        {!sent ? <>
          <h1 className="auth-title">Forgot Password?</h1>
          <p className="auth-subtitle">Enter your email and we'll send a reset link</p>
          <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: '1.5rem' }}>
            <div className="form-group">
              <label htmlFor="fp-email">Email Address</label>
              <div className="input-icon-wrap">
                <Mail size={15} className="input-icon" />
                <input id="fp-email" type="email" placeholder="you@college.edu"
                  value={email} onChange={e => setEmail(e.target.value)} required style={{ paddingLeft: '2.2rem' }} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
              {loading ? <span className="spinner" /> : 'Send Reset Link'}
            </button>
          </form>
        </> : <>
          <div style={{ width: 56, height: 56, background: 'rgba(16,185,129,0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Mail size={24} color="var(--success)" />
          </div>
          <h1 className="auth-title">Check your email!</h1>
          <p className="auth-subtitle">Reset link sent to <strong>{email}</strong></p>
        </>}
        <p className="auth-switch" style={{ marginTop: '1rem' }}>
          <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowLeft size={14} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  )
}
