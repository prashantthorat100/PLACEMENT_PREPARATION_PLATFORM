import { useSelector } from 'react-redux'
import { Flame, Trophy, Calendar, Target, TrendingUp, BookOpen, Bookmark, RotateCcw } from 'lucide-react'

const Ring = ({ pct, size = 80, stroke = 8, color = 'var(--primary)' }) => {
  const r  = (size - stroke) / 2
  const c  = 2 * Math.PI * r
  const off = c - (pct / 100) * c
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={stroke}
        strokeDasharray={c} strokeDashoffset={off}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: 'stroke-dashoffset 1s ease' }}
      />
    </svg>
  )
}

const StatCard = ({ icon: Icon, label, value, sub, color = 'var(--primary)', pct }) => (
  <div className="stat-card">
    <div className="stat-icon" style={{ background: `color-mix(in srgb, ${color} 12%, transparent)`, color }}>
      <Icon size={18} />
    </div>
    <div className="stat-body">
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
    {pct !== undefined && (
      <div className="stat-ring">
        <Ring pct={pct} size={56} stroke={5} color={color} />
        <span className="stat-ring-label">{pct}%</span>
      </div>
    )}
  </div>
)

export default function CodingStats() {
  const stats  = useSelector(s => s.coding.dashboardStats)
  const streak = useSelector(s => s.coding.streak)
  const topics = useSelector(s => s.coding.topics)

  if (!stats) return null

  const easy   = stats.solvedEasy   || 0
  const medium = stats.solvedMedium || 0
  const hard   = stats.solvedHard   || 0

  const withProgress = topics.filter(t => t.total > 0)
  const strongest = withProgress.length
    ? [...withProgress].sort((a, b) => b.solved - a.solved)[0]
    : null
  const weakest = withProgress.length
    ? [...withProgress].sort((a, b) => a.completionPct - b.completionPct)[0]
    : null

  return (
    <div className="coding-stats">
      {/* Overview Ring */}
      <div className="stats-overview card">
        <div className="stats-ring-wrap">
          <Ring pct={stats.completionPct} size={110} stroke={10} />
          <div className="stats-ring-center">
            <span className="ring-big">{stats.totalSolved}</span>
            <span className="ring-small">/ {stats.totalProblems}</span>
          </div>
        </div>
        <div className="stats-overview-info">
          <h3>Overall Progress</h3>
          <p className="stats-pct-label">{stats.completionPct}% Complete</p>
          <div className="diff-breakdown">
            <span className="db-easy">
              <span className="db-dot" />
              Easy: <strong>{easy}</strong>
            </span>
            <span className="db-medium">
              <span className="db-dot" />
              Medium: <strong>{medium}</strong>
            </span>
            <span className="db-hard">
              <span className="db-dot" />
              Hard: <strong>{hard}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="stat-cards-grid">
        <StatCard
          icon={Flame}
          label="Current Streak"
          value={`${streak?.current || 0} days`}
          sub={`Longest: ${streak?.longest || 0} days`}
          color="var(--warning)"
        />
        <StatCard
          icon={Calendar}
          label="Active Days"
          value={streak?.totalActiveDays || 0}
          sub={`Today: ${streak?.solvedToday || 0} solved`}
          color="var(--accent)"
        />
        <StatCard
          icon={TrendingUp}
          label="This Week"
          value={stats.thisWeek || 0}
          sub={`This Month: ${stats.thisMonth || 0}`}
          color="var(--success)"
        />
        <StatCard
          icon={Target}
          label="Remaining"
          value={stats.remaining || 0}
          sub="problems left"
          color="var(--secondary)"
        />
        <StatCard
          icon={Bookmark}
          label="Bookmarked"
          value={stats.bookmarks || 0}
          sub="saved for later"
          color="var(--primary)"
        />
        <StatCard
          icon={RotateCcw}
          label="Revision"
          value={stats.revisions || 0}
          sub="pending review"
          color="var(--danger)"
        />
        {strongest && (
          <StatCard
            icon={Trophy}
            label="Strongest Topic"
            value={strongest.name}
            sub={`${strongest.solved}/${strongest.total} solved`}
            color="var(--success)"
          />
        )}
        {weakest && (
          <StatCard
            icon={BookOpen}
            label="Weakest Topic"
            value={weakest.name}
            sub={`${weakest.completionPct}% complete`}
            color="#f97316"
          />
        )}
      </div>
    </div>
  )
}
