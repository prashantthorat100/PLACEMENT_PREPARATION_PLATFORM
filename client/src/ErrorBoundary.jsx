import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, info: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    this.setState({ info })
    console.error('🔴 React ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', background: '#0a0b0f', color: '#f1f5f9',
          fontFamily: 'Inter, sans-serif', padding: '2rem', textAlign: 'center'
        }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>💥</div>
          <h1 style={{ color: '#ef4444', fontSize: '1.3rem', marginBottom: '0.5rem' }}>
            Something crashed
          </h1>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Open DevTools (F12) → Console for the full error trace
          </p>
          <div style={{
            background: '#1c2030', border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px', padding: '1rem 1.5rem', maxWidth: '700px',
            textAlign: 'left', fontSize: '0.8rem', color: '#fca5a5',
            whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.7
          }}>
            <strong style={{ color: '#ef4444' }}>{this.state.error?.name}: </strong>
            {this.state.error?.message}
            {'\n\n'}
            {this.state.info?.componentStack}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.5rem', padding: '0.6rem 1.4rem',
              background: 'linear-gradient(135deg,#06b6d4,#14b8a6)',
              color: '#fff', border: 'none', borderRadius: '8px',
              fontFamily: 'Inter, sans-serif', fontWeight: 600,
              cursor: 'pointer', fontSize: '0.88rem'
            }}
          >
            Reload Page
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
