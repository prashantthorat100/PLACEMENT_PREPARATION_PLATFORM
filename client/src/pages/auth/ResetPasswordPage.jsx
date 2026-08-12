import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Zap, Lock, Eye, EyeOff } from 'lucide-react'
import api from '../../services/api'
import './AuthPage.css'

export default function ResetPasswordPage() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) return toast.error('Passwords do not match')
    setLoading(true)
    try {
      await api.put(`/auth/reset-password/${token}`, { password })
      toast.success('Password reset! Please login.')
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-card animate-fade-in">
        <div className="auth-logo">
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">Enter your new password below</p>
        <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: '1.5rem' }}>
          <div className="form-group">
            <label htmlFor="rp-password">New Password</label>
            <div className="input-icon-wrap">
              <Lock size={15} className="input-icon" />
              <input id="rp-password" type={showPass ? 'text' : 'password'} value={password}
                onChange={e => setPassword(e.target.value)} required minLength={8} style={{ paddingLeft: '2.2rem' }} />
              <button type="button" className="toggle-pass" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="rp-confirm">Confirm Password</label>
            <div className="input-icon-wrap">
              <Lock size={15} className="input-icon" />
              <input id="rp-confirm" type="password" value={confirm}
                onChange={e => setConfirm(e.target.value)} required style={{ paddingLeft: '2.2rem' }} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Reset Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
