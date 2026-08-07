import { useDispatch, useSelector } from 'react-redux'
import { ChevronDown, ChevronRight, Lock } from 'lucide-react'
import { toggleTopic } from '../../store/codingSlice'
import ProblemCard from './ProblemCard'

export default function TopicAccordion({ topic, problems, onNote, onHint }) {
  const dispatch  = useDispatch()
  const expanded  = useSelector(s => s.coding.expandedTopics[topic.name])
  const pct       = topic.completionPct || 0

  const diffDot = (count, cls) => count > 0
    ? <span className={`diff-dot ${cls}`} title={`${count} ${cls}`}>{count}</span>
    : null

  return (
    <div className={`topic-accordion ${expanded ? 'expanded' : ''}`}>
      <button
        className="topic-header"
        onClick={() => dispatch(toggleTopic(topic.name))}
        aria-expanded={expanded}
      >
        <div className="topic-header-left">
          <span className="topic-chevron">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
          <span className="topic-name">{topic.name}</span>
          <div className="topic-diff-dots">
            {diffDot(topic.easy,   'easy')}
            {diffDot(topic.medium, 'medium')}
            {diffDot(topic.hard,   'hard')}
          </div>
        </div>

        <div className="topic-header-right">
          <div className="topic-progress-wrap">
            <div className="topic-progress-bar">
              <div className="topic-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="topic-progress-label">
              {topic.solved}/{topic.total}
            </span>
          </div>
          <span className={`topic-pct-badge ${pct >= 100 ? 'complete' : pct >= 50 ? 'half' : ''}`}>
            {pct}%
          </span>
        </div>
      </button>

      {expanded && (
        <div className="topic-problems">
          {problems.length === 0 ? (
            <div className="topic-empty">
              <Lock size={14} />
              <span>No problems match current filters</span>
            </div>
          ) : (
            problems.map(p => (
              <ProblemCard
                key={p._id}
                problem={p}
                onNote={onNote}
                onHint={onHint}
              />
            ))
          )}
        </div>
      )}
    </div>
  )
}
