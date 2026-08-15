import { useState } from 'react'
import { useDispatch } from 'react-redux'
import {
  ExternalLink, Bookmark, BookmarkCheck, RotateCcw,
  FileText, PlayCircle, Lightbulb, Star, CheckCircle2, Circle,
  Clock, BarChart2, ChevronDown, ChevronUp, StickyNote
} from 'lucide-react'
import { toggleSolved, toggleBookmark, toggleRevision, optimisticToggleSolved, optimisticToggleBookmark, fetchDSADashboard, fetchDSATopics } from '../../store/codingSlice'

const DIFF_COLOR = { Easy: 'easy', Medium: 'medium', Hard: 'hard' }

export default function ProblemCard({ problem, onNote, onHint, compact = false }) {
  const dispatch  = useDispatch()
  const [actioning, setActioning] = useState(null)

  const prog    = problem.progress || {}
  const solved  = !!prog.isSolved
  const bookmarked = !!prog.isBookmarked
  const revision   = !!prog.isRevision

  const handleSolve = async (e) => {
    e.stopPropagation()
    setActioning('solve')
    dispatch(optimisticToggleSolved(problem._id))
    try {
      await dispatch(toggleSolved(problem._id))
      dispatch(fetchDSADashboard())
      dispatch(fetchDSATopics())
    } catch (_) {
      dispatch(optimisticToggleSolved(problem._id)) // revert
    } finally {
      setActioning(null)
    }
  }

  const handleBookmark = async (e) => {
    e.stopPropagation()
    setActioning('bm')
    dispatch(optimisticToggleBookmark(problem._id))
    try { await dispatch(toggleBookmark(problem._id)) }
    catch (_) { dispatch(optimisticToggleBookmark(problem._id)) }
    finally { setActioning(null) }
  }

  const handleRevision = async (e) => {
    e.stopPropagation()
    setActioning('rev')
    try { await dispatch(toggleRevision(problem._id)) }
    finally { setActioning(null) }
  }

  const stars = Array.from({ length: 5 }, (_, i) => i < problem.importanceRating)

  return (
    <div className={`problem-card ${solved ? 'problem-solved' : ''} ${compact ? 'problem-compact' : ''}`}>
      {/* Number + Solved indicator */}
      <button
        className={`solve-btn ${solved ? 'solved' : ''}`}
        onClick={handleSolve}
        disabled={actioning === 'solve'}
        title={solved ? 'Mark as unsolved' : 'Mark as solved'}
      >
        {solved
          ? <CheckCircle2 size={20} />
          : <Circle size={20} />
        }
      </button>

      {/* Problem Info */}
      <div className="problem-info">
        <div className="problem-top">
          <span className="problem-number">#{problem.number}</span>
          <span className={`diff-badge diff-${DIFF_COLOR[problem.difficulty]}`}>
            {problem.difficulty}
          </span>
          {problem.companies?.slice(0, 3).map(c => (
            <span key={c} className="company-chip">{c}</span>
          ))}
          {problem.companies?.length > 3 && (
            <span className="company-chip company-more">+{problem.companies.length - 3}</span>
          )}
        </div>

        <div className="problem-title-row">
          <span className="problem-title">{problem.title}</span>
        </div>

        {!compact && (
          <div className="problem-meta">
            <span className="meta-item">
              <Clock size={11} />
              {problem.estimatedTime}m
            </span>
            <span className="meta-item">
              <BarChart2 size={11} />
              {problem.acceptanceRate > 0 ? `${problem.acceptanceRate}%` : 'N/A'}
            </span>
            <span className="meta-stars">
              {stars.map((on, i) => (
                <Star key={i} size={10} fill={on ? 'currentColor' : 'none'} />
              ))}
            </span>
            {problem.subtopic && (
              <span className="meta-topic">{problem.subtopic}</span>
            )}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="problem-actions">
        {problem.leetcodeUrl && (
          <a
            href={problem.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn action-practice"
            title="Practice on LeetCode"
            onClick={e => e.stopPropagation()}
          >
            <ExternalLink size={13} />
            <span>Practice</span>
          </a>
        )}

        {problem.youtubeUrl && (
          <a
            href={problem.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn action-video"
            title="Watch Video Solution"
            onClick={e => e.stopPropagation()}
          >
            <PlayCircle size={13} />
          </a>
        )}

        {problem.articleUrl && (
          <a
            href={problem.articleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="action-btn action-article"
            title="Read Article"
            onClick={e => e.stopPropagation()}
          >
            <FileText size={13} />
          </a>
        )}

        {problem.hints?.length > 0 && (
          <button
            className="action-btn action-hint"
            title="View Hints"
            onClick={(e) => { e.stopPropagation(); onHint?.(problem) }}
          >
            <Lightbulb size={13} />
          </button>
        )}

        <button
          className="action-btn action-note"
          title="Add Note"
          onClick={(e) => { e.stopPropagation(); onNote?.(problem) }}
        >
          <StickyNote size={13} />
          {prog.notes && <span className="note-dot" />}
        </button>

        <button
          className={`action-btn action-bookmark ${bookmarked ? 'active' : ''}`}
          title={bookmarked ? 'Remove Bookmark' : 'Bookmark'}
          onClick={handleBookmark}
          disabled={actioning === 'bm'}
        >
          {bookmarked ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
        </button>

        <button
          className={`action-btn action-revision ${revision ? 'active' : ''}`}
          title={revision ? 'Remove from Revision' : 'Mark for Revision'}
          onClick={handleRevision}
          disabled={actioning === 'rev'}
        >
          <RotateCcw size={13} />
        </button>
      </div>
    </div>
  )
}
