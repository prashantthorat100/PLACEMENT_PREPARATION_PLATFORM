import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Code2, LayoutDashboard, BookOpen, Building2,
  Bookmark, RotateCcw, Zap, ChevronDown, ChevronUp,
  ListFilter, Search, Loader2
} from 'lucide-react'

import {
  fetchDSADashboard, fetchDSATopics, fetchDSAProblems,
  fetchDSADaily, fetchDSACompanies, fetchDSABookmarks, fetchDSARevisions,
  fetchDSACompanyProblems,
  setActiveTab, expandAllTopics, collapseAllTopics,
} from '../../store/codingSlice'

import CodingStats    from '../../components/coding/CodingStats'
import CodingHeatmap  from '../../components/coding/CodingHeatmap'
import DailyChallenge from '../../components/coding/DailyChallenge'
import TopicAccordion from '../../components/coding/TopicAccordion'
import ProblemCard    from '../../components/coding/ProblemCard'
import FilterBar      from '../../components/coding/FilterBar'
import NoteModal      from '../../components/coding/NoteModal'
import HintModal      from '../../components/coding/HintModal'
import { getDSADisplayTopic, getDSATopicOrder } from '../../constants/dsaTopics'

import './CodingPage.css'

/* ─── Tab definitions ─── */
const TABS = [
  { id: 'dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { id: 'sheet',     label: 'DSA Sheet',  icon: BookOpen },
  { id: 'daily',     label: 'Daily',      icon: Zap },
  { id: 'companies', label: 'Companies',  icon: Building2 },
  { id: 'bookmarks', label: 'Bookmarks',  icon: Bookmark },
  { id: 'revision',  label: 'Revision',   icon: RotateCcw },
]

/* ─── Company Card ─── */
function CompanyCard({ company, onClick, active }) {
  const pct = company.total > 0 ? Math.round((company.solved / company.total) * 100) : 0
  return (
    <button type="button" className={`company-card ${active ? 'company-card-active' : ''}`} onClick={() => onClick(company.name)}>
      <div className="company-avatar">
        {company.name[0]}
      </div>
      <div className="company-info">
        <h4>{company.name}</h4>
        <div className="company-meta">
          <span className="diff-badge diff-easy">{company.easy} Easy</span>
          <span className="diff-badge diff-medium">{company.medium} Med</span>
          <span className="diff-badge diff-hard">{company.hard} Hard</span>
        </div>
        <div className="company-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span>{company.solved}/{company.total} · {pct}%</span>
        </div>
      </div>
    </button>
  )
}

/* ─── Main Page ─── */
export default function CodingPage() {
  const dispatch = useDispatch()
  const {
    activeTab, filters, topics, problems, loadingProblems,
    loading, daily, companies, bookmarks, revisions, expandedTopics,
    dashboardStats,
  } = useSelector(s => s.coding)

  const [noteModal, setNoteModal] = useState(null)
  const [hintModal, setHintModal] = useState(null)
  const [selectedCompany, setSelectedCompany] = useState(null)
  const [companyProblems, setCompanyProblems] = useState([])
  const [loadingCompany, setLoadingCompany] = useState(false)

  /* Initial data load */
  useEffect(() => {
    dispatch(fetchDSADashboard())
    dispatch(fetchDSATopics())
    dispatch(fetchDSADaily())
    dispatch(fetchDSACompanies())
  }, [dispatch])

  /* Re-fetch problems whenever filters change (for sheet tab) */
  useEffect(() => {
    if (activeTab === 'sheet' || activeTab === 'dashboard') {
      const params = {}
      if (filters.topic)      params.topic      = filters.topic
      if (filters.difficulty) params.difficulty  = filters.difficulty
      if (filters.company)    params.company     = filters.company
      if (filters.status)     params.status      = filters.status
      if (filters.search)     params.search      = filters.search
      if (filters.sort)       params.sort        = filters.sort
      params.limit = 500  // load all at once for sheet grouping
      dispatch(fetchDSAProblems(params))
    }
  }, [dispatch, filters, activeTab])

  useEffect(() => {
    if (activeTab === 'bookmarks') dispatch(fetchDSABookmarks())
    if (activeTab === 'revision')  dispatch(fetchDSARevisions())
    if (activeTab !== 'companies') {
      setSelectedCompany(null)
      setCompanyProblems([])
    }
  }, [dispatch, activeTab])

  const handleCompanySelect = async (name) => {
    if (selectedCompany === name) {
      setSelectedCompany(null)
      setCompanyProblems([])
      return
    }
    setSelectedCompany(name)
    setLoadingCompany(true)
    try {
      const result = await dispatch(fetchDSACompanyProblems(name)).unwrap()
      setCompanyProblems(result.problems || [])
    } catch (_) {
      setCompanyProblems([])
    } finally {
      setLoadingCompany(false)
    }
  }

  const totalProblems = dashboardStats?.totalProblems

  /* Group problems by topic for accordion */
  const problemsByTopic = useMemo(() => {
    const map = {}
    problems.forEach(p => {
      const displayTopic = getDSADisplayTopic(p)
      if (!map[displayTopic]) map[displayTopic] = []
      map[displayTopic].push(p)
    })
    return map
  }, [problems])

  /* Merge topics with per-topic problem list */
  const topicsWithProblems = useMemo(() =>
    [...topics]
      .sort((a, b) => getDSATopicOrder(a.name) - getDSATopicOrder(b.name) || a.name.localeCompare(b.name))
      .map(t => ({
        ...t,
        problems: [...(problemsByTopic[t.name] || [])].sort((a, b) => a.number - b.number),
      })),
  [topics, problemsByTopic])

  const allExpanded = topics.length > 0 && topics.every(t => expandedTopics[t.name])

  return (
    <div className="coding-page animate-fade-in">
      {/* Page Header */}
      <div className="coding-header">
        <div className="coding-header-left">
          <div className="coding-logo">
            <Code2 size={22} />
          </div>
          <div>
            <h1 className="coding-title">DSA Practice</h1>
            <p className="coding-sub">
              Striver A2Z · Apna College · Interview Prep
              {totalProblems ? ` — ${totalProblems} Problems` : ''}
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="coding-tabs">
        {TABS.map(tab => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              className={`coding-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => dispatch(setActiveTab(tab.id))}
            >
              <Icon size={15} />
              {tab.label}
              {tab.id === 'bookmarks' && bookmarks.length > 0 && (
                <span className="tab-badge">{bookmarks.length}</span>
              )}
              {tab.id === 'revision' && revisions.length > 0 && (
                <span className="tab-badge tab-badge-warn">{revisions.length}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* ─── Dashboard ─── */}
      {activeTab === 'dashboard' && (
        <div className="coding-dashboard animate-fade-in">
          {loading ? (
            <div className="coding-loading">
              <Loader2 size={32} className="animate-spin" />
              <p>Loading your progress…</p>
            </div>
          ) : (
            <>
              <CodingStats />
              <CodingHeatmap />
              <DailyChallenge />
            </>
          )}
        </div>
      )}

      {/* ─── DSA Sheet ─── */}
      {activeTab === 'sheet' && (
        <div className="coding-sheet animate-fade-in">
          <FilterBar />

          <div className="sheet-toolbar">
            <span className="sheet-count">
              {loadingProblems ? '…' : `${problems.length} problems`}
            </span>
            <div className="sheet-expand-btns">
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => allExpanded ? dispatch(collapseAllTopics()) : dispatch(expandAllTopics())}
              >
                {allExpanded ? <><ChevronUp size={13}/> Collapse All</> : <><ChevronDown size={13}/> Expand All</>}
              </button>
            </div>
          </div>

          {loadingProblems ? (
            <div className="coding-loading">
              <Loader2 size={28} className="animate-spin" />
            </div>
          ) : topicsWithProblems.length === 0 ? (
            <div className="coding-empty card">
              <Search size={32} opacity={0.3} />
              <p>No problems found</p>
              <span>Try adjusting your filters</span>
            </div>
          ) : (
            <div className="sheet-topics">
              {topicsWithProblems.map(topic => (
                <TopicAccordion
                  key={topic.name}
                  topic={topic}
                  problems={topic.problems}
                  onNote={setNoteModal}
                  onHint={setHintModal}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Daily Challenges ─── */}
      {activeTab === 'daily' && (
        <div className="coding-daily animate-fade-in">
          <DailyChallenge onNote={setNoteModal} onHint={setHintModal} />
        </div>
      )}

      {/* ─── Companies ─── */}
      {activeTab === 'companies' && (
        <div className="coding-companies animate-fade-in">
          <div className="companies-header">
            <h2>Company-Wise Questions</h2>
            <p>Track your preparation for specific companies</p>
          </div>
          {companies.length === 0 ? (
            <div className="coding-empty card">
              <Building2 size={32} opacity={0.3} />
              <p>Loading companies…</p>
            </div>
          ) : (
            <div className="companies-grid">
              {companies.map(c => (
                <CompanyCard
                  key={c.name}
                  company={c}
                  active={selectedCompany === c.name}
                  onClick={handleCompanySelect}
                />
              ))}
            </div>
          )}

          {selectedCompany && (
            <div className="company-problems-panel animate-fade-in">
              <div className="section-header">
                <h2>{selectedCompany} Questions</h2>
                <p>{companyProblems.length} problems tagged for this company</p>
              </div>
              {loadingCompany ? (
                <div className="coding-loading">
                  <Loader2 size={28} className="animate-spin" />
                </div>
              ) : companyProblems.length === 0 ? (
                <div className="coding-empty card">
                  <p>No problems found for {selectedCompany}</p>
                </div>
              ) : (
                <div className="flat-problem-list">
                  {companyProblems.map(p => (
                    <ProblemCard key={p._id} problem={p} onNote={setNoteModal} onHint={setHintModal} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ─── Bookmarks ─── */}
      {activeTab === 'bookmarks' && (
        <div className="coding-bookmarks animate-fade-in">
          <div className="section-header">
            <h2>Bookmarks <span className="count-badge">{bookmarks.length}</span></h2>
            <p>Problems saved for later</p>
          </div>
          {bookmarks.length === 0 ? (
            <div className="coding-empty card">
              <Bookmark size={32} opacity={0.3} />
              <p>No bookmarks yet</p>
              <span>Click the bookmark icon on any problem to save it here.</span>
            </div>
          ) : (
            <div className="flat-problem-list">
              {bookmarks.map(p => (
                <ProblemCard key={p._id} problem={p} onNote={setNoteModal} onHint={setHintModal} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Revision ─── */}
      {activeTab === 'revision' && (
        <div className="coding-revision animate-fade-in">
          <div className="section-header">
            <h2>Revision List <span className="count-badge">{revisions.length}</span></h2>
            <p>Problems you've flagged for review</p>
          </div>
          {revisions.length === 0 ? (
            <div className="coding-empty card">
              <RotateCcw size={32} opacity={0.3} />
              <p>No revisions pending</p>
              <span>Click the revision icon on solved problems to schedule them here.</span>
            </div>
          ) : (
            <div className="flat-problem-list">
              {revisions.map(p => (
                <ProblemCard key={p._id} problem={p} onNote={setNoteModal} onHint={setHintModal} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {noteModal && <NoteModal problem={noteModal} onClose={() => setNoteModal(null)} />}
      {hintModal && <HintModal problem={hintModal} onClose={() => setHintModal(null)} />}
    </div>
  )
}
