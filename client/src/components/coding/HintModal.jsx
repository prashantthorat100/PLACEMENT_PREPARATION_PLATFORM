import { X, Lightbulb } from 'lucide-react'

export default function HintModal({ problem, onClose }) {
  if (!problem) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box hint-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <Lightbulb size={16} className="hint-icon" />
            <div>
              <h3>Hints</h3>
              <p className="modal-sub">#{problem.number} · {problem.title}</p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body">
          {problem.hints?.length > 0 ? (
            <div className="hint-list">
              {problem.hints.map((hint, i) => (
                <div key={i} className="hint-item">
                  <div className="hint-num">{i + 1}</div>
                  <p>{hint}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="hint-empty">
              <Lightbulb size={24} opacity={0.4} />
              <p>No hints available for this problem.</p>
            </div>
          )}

          {problem.editorial && (
            <div className="hint-editorial">
              <h4>Editorial Note</h4>
              <p>{problem.editorial}</p>
            </div>
          )}
        </div>

        <div className="modal-footer">
          {problem.leetcodeUrl && (
            <a
              href={problem.leetcodeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-sm"
            >
              Open on LeetCode →
            </a>
          )}
          <button className="btn btn-outline btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
