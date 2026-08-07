import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Search, X, SortAsc } from 'lucide-react'
import { setFilter, clearFilters } from '../../store/codingSlice'

/* Must match topic names in server/scripts/seedDSA.js */
const TOPICS = [
  'Arrays','Sorting','Strings','Two Pointer','Sliding Window','Binary Search',
  'Linked List','Stack','Queue & Deque','Recursion','Backtracking',
  'Binary Tree','BST','Heap','HashMap',
  'Graph','Greedy','Dynamic Programming','Trie','Bit Manipulation',
  'Segment Tree','Disjoint Set Union','Advanced Graphs',
]

const DIFFICULTIES = ['Easy','Medium','Hard']
const STATUSES = [
  { value: 'solved',     label: 'Solved' },
  { value: 'unsolved',   label: 'Unsolved' },
  { value: 'bookmarked', label: 'Bookmarked' },
  { value: 'revision',   label: 'Revision' },
]
const SORTS = [
  { value: 'number',      label: 'Problem #' },
  { value: 'difficulty',  label: 'Difficulty' },
  { value: 'alphabetical',label: 'A → Z' },
  { value: 'frequency',   label: 'Interview Freq' },
  { value: 'acceptance',  label: 'Acceptance %' },
  { value: 'time',        label: 'Est. Time' },
]
const COMPANIES = [
  'Amazon','Google','Microsoft','Adobe','Atlassian','Oracle',
  'Flipkart','Walmart','Salesforce','NVIDIA','Uber','Apple','Meta',
  'TCS','Infosys','Accenture','Capgemini',
]

export default function FilterBar() {
  const dispatch = useDispatch()
  const filters  = useSelector(s => s.coding.filters)
  const [searchLocal, setSearchLocal] = useState(filters.search)

  useEffect(() => { setSearchLocal(filters.search) }, [filters.search])

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchLocal !== filters.search) dispatch(setFilter({ search: searchLocal }))
    }, 300)
    return () => clearTimeout(t)
  }, [searchLocal, filters.search, dispatch])

  const hasActive = Object.values(filters).some(v => v && v !== 'number')

  const set = (key, val) => dispatch(setFilter({ [key]: val }))

  return (
    <div className="filter-bar">
      {/* Search */}
      <div className="filter-search">
        <Search size={14} className="filter-search-icon" />
        <input
          type="text"
          placeholder="Search problems…"
          value={searchLocal}
          onChange={e => setSearchLocal(e.target.value)}
          className="filter-input"
        />
        {searchLocal && (
          <button className="filter-clear-btn" onClick={() => { setSearchLocal(''); set('search', '') }}>
            <X size={12} />
          </button>
        )}
      </div>

      {/* Topic */}
      <select
        className="filter-select"
        value={filters.topic}
        onChange={e => set('topic', e.target.value)}
      >
        <option value="">All Topics</option>
        {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
      </select>

      {/* Difficulty */}
      <select
        className="filter-select"
        value={filters.difficulty}
        onChange={e => set('difficulty', e.target.value)}
      >
        <option value="">All Levels</option>
        {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
      </select>

      {/* Company */}
      <select
        className="filter-select"
        value={filters.company}
        onChange={e => set('company', e.target.value)}
      >
        <option value="">All Companies</option>
        {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      {/* Status */}
      <select
        className="filter-select"
        value={filters.status}
        onChange={e => set('status', e.target.value)}
      >
        <option value="">All Status</option>
        {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>

      {/* Sort */}
      <div className="filter-sort">
        <SortAsc size={13} />
        <select
          className="filter-select sort-select"
          value={filters.sort}
          onChange={e => set('sort', e.target.value)}
        >
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* Clear */}
      {hasActive && (
        <button className="filter-clear-all" onClick={() => dispatch(clearFilters())}>
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  )
}
