import { useSelector } from 'react-redux'
import { Zap, ExternalLink, Clock, BarChart2, CheckCircle2, Circle } from 'lucide-react'
import { useDispatch } from 'react-redux'
import { toggleSolved, optimisticToggleSolved, fetchDSADashboard, fetchDSADaily } from '../../store/codingSlice'
import { useState } from 'react'

const DIFF_COLOR = { Easy: 'easy', Medium: 'medium', Hard: 'hard' }

export default function DailyChallenge({ onNote, onHint, compact = false }) {
  const dispatch = useDispatch()
  const daily = useSelector(s => s.coding.daily)
  const [actioning, setActioning] = useState(null)

  const handleSolve = async (e, problem) => {
    e.preventDefault()
    e.stopPropagation()
    setActioning(problem._id)
    dispatch(optimisticToggleSolved(problem._id))
    try {
      await dispatch(toggleSolved(problem._id))
      dispatch(fetchDSADashboard())
      dispatch(fetchDSADaily())
    } catch (_) {
      dispatch(optimisticToggleSolved(problem._id))
    } finally {
      setActioning(null)
    }
  }

  if (!daily?.length) return (
    <div className="daily-empty card">
      <Zap size={28} opacity={0.4} />
      <p>No daily challenges available yet.</p>
      <span>Come back after solving some problems!</span>
    </div>
  )

  return (
    <div className="daily-section">
      <div className="daily-header">
        <div className="daily-title-row">
          <Zap size={18} className="daily-zap" />
          <h3>Today's Challenges</h3>
          <span className="daily-badge">{daily.length} problems</span>
        </div>
        <p className="daily-sub">Recommended based on your roadmap and weak areas</p>
      </div>

      <div className="daily-grid">
        {daily.map((p, i) => {
          const solved = !!p.progress?.isSolved
          return (
          <div key={p._id || i} className={`daily-card ${solved ? 'daily-card-solved' : ''}`}>
            <div className="daily-card-top">
              <button
                type="button"
                className={`daily-solve-btn ${solved ? 'solved' : ''}`}
                onClick={(e) => handleSolve(e, p)}
                disabled={actioning === p._id}
                title={solved ? 'Mark unsolved' : 'Mark solved'}
              >
                {solved ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              </button>
              <span className="daily-num">#{p.number || i+1}</span>
              <span className={`diff-badge diff-${DIFF_COLOR[p.difficulty]}`}>
                {p.difficulty}
              </span>
            </div>
            <h4 className="daily-card-title">{p.title}</h4>
            <div className="daily-card-meta">
              <span><Clock size={11} /> {p.estimatedTime}m</span>
              {p.acceptanceRate > 0 && <span><BarChart2 size={11} /> {p.acceptanceRate}%</span>}
              <span className="daily-topic">{p.topic}</span>
            </div>
            <div className="daily-card-actions">
              {p.leetcodeUrl && (
                <a
                  href={p.leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="daily-practice-btn btn btn-primary btn-sm"
                >
                  <ExternalLink size={12} />
                  Practice
                </a>
              )}
            </div>
          </div>
        )})}
      </div>
    </div>
  )
}
