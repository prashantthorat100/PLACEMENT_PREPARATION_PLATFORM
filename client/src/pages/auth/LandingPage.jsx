import { Link } from 'react-router-dom'
import { Zap, ArrowRight, Brain, Code2, FileText, Building2, Trophy, Bot, Star, Users, TrendingUp, Shield } from 'lucide-react'
import './LandingPage.css'

const features = [
  { icon: Brain, title: 'AI Mock Interviews', desc: 'Practice with real-time AI feedback on speech, confidence, and answers.' },
  { icon: FileText, title: 'Smart Resume Builder', desc: 'Build ATS-optimized resumes with AI suggestions and score tracking.' },
  { icon: Code2, title: 'Coding Practice', desc: '500+ DSA problems with online judge, hints, and AI code review.' },
  { icon: Building2, title: 'Company Tracker', desc: 'Kanban-style tracker for all your job applications and interview stages.' },
  { icon: Trophy, title: 'Gamified Learning', desc: 'Earn XP, badges, and climb leaderboards as you prepare.' },
  { icon: Bot, title: 'AI Career Mentor', desc: 'Get personalized roadmaps, study plans, and career advice 24/7.' },
]

const stats = [
  { value: '500+', label: 'DSA Problems' },
  { value: '50+', label: 'Companies' },
  { value: '10+', label: 'Roadmaps' },
  { value: '100%', label: 'Free to Use' },
]

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="nav-logo">
          <div className="logo-icon"><Zap size={18} /></div>
          <span>PlaceMax</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#stats">Stats</a>
        </div>
        <div className="nav-cta">
          <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content animate-fade-in">
          <div className="badge badge-primary hero-badge">
            <Star size={12} /> AI-Powered Placement Platform
          </div>
          <h1 className="hero-title">
            Prepare Smarter.<br />
            <span className="gradient-text">Get Placed Faster.</span>
          </h1>
          <p className="hero-desc">
            The ultimate platform for engineering students — AI mock interviews, resume builder,
            DSA practice, roadmaps, and company tracking. All in one place.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Start for Free <ArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn btn-outline">
              Login to Dashboard
            </Link>
          </div>
          <div className="hero-roles">
            <span>For Students</span><span className="dot">•</span>
            <span>Faculty</span><span className="dot">•</span>
            <span>Recruiters</span><span className="dot">•</span>
            <span>Admins</span>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section" id="stats">
        {stats.map(({ value, label }) => (
          <div className="stat-card" key={label}>
            <div className="stat-value gradient-text">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="features-section" id="features">
        <h2 className="section-title">Everything You Need to <span className="gradient-text">Get Placed</span></h2>
        <p className="section-desc">Comprehensive tools built specifically for engineering students targeting top companies.</p>
        <div className="features-grid">
          {features.map(({ icon: Icon, title, desc }) => (
            <div className="feature-card" key={title}>
              <div className="feature-icon"><Icon size={24} /></div>
              <h3>{title}</h3>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-glow" />
        <h2>Ready to Start Your Placement Journey?</h2>
        <p>Join thousands of students already using PlaceMax to land their dream jobs.</p>
        <Link to="/register" className="btn btn-primary">
          Create Free Account <ArrowRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-logo">
          <div className="logo-icon"><Zap size={16} /></div>
          <span>PlaceMax</span>
        </div>
        <p>© 2024 PlaceMax. Built for students, by students.</p>
      </footer>
    </div>
  )
}
