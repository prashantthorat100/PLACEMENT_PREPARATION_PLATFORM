import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { X, StickyNote, Save } from 'lucide-react'
import { saveNote } from '../../store/codingSlice'
import toast from 'react-hot-toast'

export default function NoteModal({ problem, onClose }) {
  const dispatch  = useDispatch()
  const [text, setText] = useState(problem?.progress?.notes || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await dispatch(saveNote({ problemId: problem._id, notes: text }))
      toast.success('Note saved!')
      onClose()
    } catch (_) {
      toast.error('Failed to save note')
    } finally {
      setSaving(false)
    }
  }

  if (!problem) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box note-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-row">
            <StickyNote size={16} />
            <div>
              <h3>My Notes</h3>
              <p className="modal-sub">#{problem.number} · {problem.title}</p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="modal-body">
          <textarea
            className="note-textarea"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={`Add your notes for "${problem.title}"…\n\n• Approach\n• Key insight\n• Common mistakes\n• Complexity: O(?)\n• Pattern: ...`}
            rows={12}
          />
          <div className="note-hint">
            Your notes are private and synced to your account.
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-outline btn-sm" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? <span className="spinner" /> : <Save size={13} />}
            {saving ? 'Saving…' : 'Save Note'}
          </button>
        </div>
      </div>
    </div>
  )
}
