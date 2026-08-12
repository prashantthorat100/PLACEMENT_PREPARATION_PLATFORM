import { useState, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { verifyOTP } from '../../store/authSlice'
import toast from 'react-hot-toast'
import { Zap, Mail } from 'lucide-react'
import api from '../../services/api'
import './AuthPage.css'

export default function OTPPage() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [otp, setOtp] = useState(
    state?.devOtp ? state.devOtp.split('') : ['', '', '', '', '', '']
  )
  const [loading, setLoading] = useState(false)
  const refs = useRef([])

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]; next[i] = val; setOtp(next)
    if (val && i < 5) refs.current[i + 1]?.focus()
  }
  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await dispatch(verifyOTP({ userId: state?.userId, otp: otp.join('') }))
    setLoading(false)
    if (verifyOTP.fulfilled.match(result)) {
      toast.success('Email verified! Welcome to PlaceMax.')
      navigate(`/${result.payload.user.role}/dashboard`, { replace: true })
    } else {
      toast.error('Invalid or expired OTP')
    }
  }

  const resend = async () => {
    try {
      await api.post('/auth/resend-otp', { userId: state?.userId })
      toast.success('OTP resent!')
    } catch { toast.error('Failed to resend OTP') }
  }

  return (
    <div className="auth-bg">
      <div className="auth-glow" />
      <div className="auth-card animate-fade-in" style={{ textAlign: 'center' }}>
        <div className="auth-logo" style={{ justifyContent: 'center' }}>
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        <div style={{ width: 56, height: 56, background: 'rgba(var(--primary-rgb), 0.15)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          <Mail size={24} color="var(--primary-light)" />
        </div>
        <h1 className="auth-title">Verify Email</h1>
        <p className="auth-subtitle">Enter the 6-digit OTP sent to<br /><strong>{state?.email || 'your email'}</strong></p>
        {state?.devOtp && (
          <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, padding: '0.6rem 1rem', margin: '0.75rem 0', fontSize: '0.82rem', color: 'var(--warning)' }}>
            🔧 <strong>Dev Mode OTP:</strong> {state.devOtp} — (auto-filled below)
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', margin: '1.5rem 0' }}>
            {otp.map((d, i) => (
              <input key={i} ref={el => { refs.current[i] = el }} id={`otp-${i}`} type="text" inputMode="numeric"
                maxLength={1} value={d}
                onChange={e => handleChange(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                style={{ width: 48, height: 56, textAlign: 'center', fontSize: '1.4rem', fontWeight: 700, borderRadius: 10, border: `2px solid ${d ? 'var(--primary)' : 'var(--border)'}` }} />
            ))}
          </div>
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading || otp.join('').length < 6}>
            {loading ? <span className="spinner" /> : 'Verify OTP'}
          </button>
        </form>
        <p className="auth-switch" style={{ marginTop: '1rem' }}>
          Didn't receive? <button type="button" onClick={resend} style={{ background: 'none', border: 'none', color: 'var(--primary-light)', fontWeight: 600, cursor: 'pointer', fontSize: '0.85rem' }}>Resend OTP</button>
        </p>
      </div>
    </div>
  )
}
