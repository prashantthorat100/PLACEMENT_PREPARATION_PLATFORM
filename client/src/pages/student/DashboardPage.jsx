import { useSelector } from 'react-redux'
import { TrendingUp, FileText, Flame, Building2, Video, Code2, BookOpen, Target, Zap, ChevronRight } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Link } from 'react-router-dom'
import './DashboardPage.css'

const weeklyData = [
  { day: 'Mon', problems: 3, hours: 2 },
  { day: 'Tue', problems: 5, hours: 4 },
  { day: 'Wed', problems: 2, hours: 1.5 },
  { day: 'Thu', problems: 8, hours: 5 },
  { day: 'Fri', problems: 6, hours: 3.5 },
  { day: 'Sat', problems: 10, hours: 6 },
  { day: 'Sun', problems: 4, hours: 2.5 },
]

const heatData = Array.from({ length: 52 * 7 }, (_, i) => ({
  date: i, count: Math.random() > 0.6 ? Math.floor(Math.random() * 5) : 0
}))

const heatColor = (count) => {
  if (count === 0) return 'var(--bg3)'
  if (count === 1) return '#1d4e35'
  if (count === 2) return '#2d7a52'
  if (count === 3) return '#3dab6e'
  return '#4ade80'
}

const TRACKER_COLS = ['Interested','Applied','OA Scheduled','OA Cleared','Interview 1','Interview 2','Offer Received']

export default function DashboardPage() {
  const { stats, profile, applications } = useSelector(s => s.student)
  const { user } = useSelector(s => s.auth)

  const topCards = [
    { icon: Target, label: 'Placement Readiness', value: `${stats?.placementReadiness || 72}%`, color: '#6366f1', sub: '+5% this week' },
    { icon: FileText, label: 'Resume Score', value: `${stats?.resumeScore || 68}/100`, color: '#8b5cf6', sub: 'ATS Optimized' },
    { icon: Flame, label: 'Day Streak', value: `${stats?.streak || 14} days`, color: '#f59e0b', sub: 'Keep it up!' },
    { icon: Building2, label: 'Applied', value: `${stats?.companiesApplied || 8}`, color: '#06b6d4', sub: '2 interviews' },
    { icon: Video, label: 'Mock Interviews', value: `${stats?.mockInterviewsDone || 5}`, color: '#10b981', sub: 'Avg: 7.4/10' },
    { icon: Code2, label: 'Problems Solved', value: `${stats?.codingSolved || 143}`, color: '#f43f5e', sub: 'Easy 80 | Med 55 | Hard 8' },
    { icon: BookOpen, label: 'CGPA', value: `${stats?.cgpa || 8.2}`, color: '#ec4899', sub: '6th Semester' },
    { icon: Zap, label: 'XP Points', value: `${stats?.xp || 3450}`, color: '#a78bfa', sub: `Level ${stats?.level || 7}` },
  ]

  const todayTasks = [
    { text: 'Solve 2 LeetCode problems', done: true },
    { text: 'Update resume with new project', done: false },
    { text: 'Practice 1 mock interview', done: false },
    { text: 'Review Amazon interview questions', done: true },
    { text: 'Complete aptitude quiz', done: false },
  ]

  const upcomingEvents = [
    { title: 'Google OA Deadline', date: 'Jul 22', type: 'deadline' },
    { title: 'Mock Interview — Technical', date: 'Jul 23', type: 'interview' },
    { title: 'TCS NQT', date: 'Jul 25', type: 'test' },
    { title: 'Infosys Career Fair', date: 'Aug 1', type: 'event' },
  ]

  const news = [
    { company: 'Google', title: 'SWE Internship 2025 open for applications', time: '2h ago' },
    { company: 'Microsoft', title: 'MSFTHIRING: 500 freshers for FY2025', time: '5h ago' },
    { company: 'Amazon', title: 'SDE-1 applications now live on campus portal', time: '1d ago' },
  ]

  return (
    <div className="dashboard animate-fade-in">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Good morning, {user?.name?.split(' ')[0] || 'Student'} 👋</h1>
          <p className="dash-sub">{profile?.college || 'Your College'} • {profile?.branch || 'CSE'} Year {profile?.year || 3}</p>
        </div>
        <Link to="/student/ai-assistant" className="btn btn-primary btn-sm">
          <Zap size={14} /> Ask AI Assistant
        </Link>
      </div>

      {/* Top Cards */}
      <div className="top-cards">
        {topCards.map(({ icon: Icon, label, value, color, sub }) => (
          <div className="top-card" key={label}>
            <div className="top-card-icon" style={{ background: `${color}22` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div className="top-card-info">
              <p className="top-card-label">{label}</p>
              <p className="top-card-value">{value}</p>
              <p className="top-card-sub">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Weekly Progress Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h3>Weekly Progress</h3>
            <span className="badge badge-primary">This Week</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="pgr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--card2)', border: 'none', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              <Area type="monotone" dataKey="problems" stroke="#6366f1" fill="url(#pgr)" strokeWidth={2} dot={false} name="Problems" />
              <Area type="monotone" dataKey="hours" stroke="#06b6d4" fill="none" strokeWidth={2} dot={false} strokeDasharray="4 2" name="Hours" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* DSA Topic Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h3>DSA Topics</h3>
            <span className="badge badge-cyan">143 Solved</span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={[
              { topic: 'Arrays', solved: 28 }, { topic: 'Strings', solved: 21 },
              { topic: 'DP', solved: 18 }, { topic: 'Trees', solved: 24 },
              { topic: 'Graphs', solved: 14 }, { topic: 'Others', solved: 38 },
            ]}>
              <XAxis dataKey="topic" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: 'var(--card2)', border: 'none', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }} />
              <Bar dataKey="solved" radius={[4, 4, 0, 0]} name="Solved">
                {['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#f43f5e'].map((c, i) => <Cell key={i} fill={c} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card heatmap-card">
        <div className="card-header">
          <h3>Coding Activity — Last 12 Months</h3>
          <div className="heatmap-legend">
            <span style={{ color: 'var(--text3)', fontSize: '0.75rem' }}>Less</span>
            {['var(--bg3)', '#1d4e35', '#2d7a52', '#3dab6e', '#4ade80'].map((c, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
            ))}
            <span style={{ color: 'var(--text3)', fontSize: '0.75rem' }}>More</span>
          </div>
        </div>
        <div className="heatmap-grid">
          {heatData.map((d, i) => (
            <div key={i} className="heat-cell" style={{ background: heatColor(d.count) }} title={`${d.count} problems`} />
          ))}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="bottom-row">
        {/* Today's Tasks */}
        <div className="card tasks-card">
          <div className="card-header">
            <h3>Today's Tasks</h3>
            <span className="badge badge-success">{todayTasks.filter(t => t.done).length}/{todayTasks.length} done</span>
          </div>
          <div className="tasks-list">
            {todayTasks.map((task, i) => (
              <div key={i} className={`task-item ${task.done ? 'done' : ''}`}>
                <div className={`task-check ${task.done ? 'checked' : ''}`} />
                <span>{task.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="card events-card">
          <div className="card-header">
            <h3>Upcoming</h3>
            <Link to="/student/calendar" className="btn btn-ghost btn-sm">View All <ChevronRight size={14} /></Link>
          </div>
          {upcomingEvents.map((ev, i) => (
            <div key={i} className="event-item">
              <div className={`event-dot event-${ev.type}`} />
              <div>
                <p className="event-title">{ev.title}</p>
                <p className="event-date">{ev.date}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Placement News */}
        <div className="card news-card">
          <div className="card-header">
            <h3>Placement News</h3>
            <span className="badge badge-danger animate-pulse">Live</span>
          </div>
          {news.map((n, i) => (
            <div key={i} className="news-item">
              <div className="news-company">{n.company[0]}</div>
              <div>
                <p className="news-title">{n.title}</p>
                <p className="news-time">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
