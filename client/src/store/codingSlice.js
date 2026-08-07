import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

/* ─── Async Thunks ─────────────────────────────────────────── */
export const fetchDSADashboard = createAsyncThunk('coding/dashboard', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/dashboard'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSATopics = createAsyncThunk('coding/topics', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/topics'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSAProblems = createAsyncThunk('coding/problems', async (params = {}, { rejectWithValue }) => {
  try {
    const q = new URLSearchParams(params).toString()
    const r = await api.get(`/dsa/problems?${q}`)
    return r.data
  } catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSADaily = createAsyncThunk('coding/daily', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/daily'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSACompanies = createAsyncThunk('coding/companies', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/companies'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSABookmarks = createAsyncThunk('coding/bookmarks', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/bookmarks'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSARevisions = createAsyncThunk('coding/revisions', async (_, { rejectWithValue }) => {
  try { const r = await api.get('/dsa/revision'); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const fetchDSACompanyProblems = createAsyncThunk('coding/companyProblems', async (name, { rejectWithValue }) => {
  try { const r = await api.get(`/dsa/company/${encodeURIComponent(name)}`); return r.data }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const toggleSolved = createAsyncThunk('coding/toggleSolved', async (problemId, { rejectWithValue }) => {
  try { const r = await api.post(`/dsa/progress/${problemId}`); return { problemId, progress: r.data.progress } }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const toggleBookmark = createAsyncThunk('coding/toggleBookmark', async (problemId, { rejectWithValue }) => {
  try { const r = await api.post(`/dsa/bookmark/${problemId}`); return { problemId, isBookmarked: r.data.isBookmarked } }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const toggleRevision = createAsyncThunk('coding/toggleRevision', async (problemId, { rejectWithValue }) => {
  try { const r = await api.post(`/dsa/revision/${problemId}`); return { problemId, isRevision: r.data.isRevision } }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

export const saveNote = createAsyncThunk('coding/saveNote', async ({ problemId, notes }, { rejectWithValue }) => {
  try { const r = await api.post(`/dsa/note/${problemId}`, { notes }); return { problemId, notes: r.data.notes } }
  catch (e) { return rejectWithValue(e.response?.data?.message) }
})

/* ─── Helpers ───────────────────────────────────────────────── */
const updateProblemProgress = (problems, problemId, updater) =>
  problems.map(p => p._id === problemId ? { ...p, progress: { ...p.progress, ...updater(p.progress) } } : p)

/* ─── Slice ─────────────────────────────────────────────────── */
const codingSlice = createSlice({
  name: 'coding',
  initialState: {
    // Dashboard
    dashboardStats: null,
    streak: null,
    heatmap: {},
    topicMap: {},
    companyStats: [],

    // Data
    topics: [],
    problems: [],
    problemsTotal: 0,
    daily: [],
    companies: [],
    bookmarks: [],
    revisions: [],

    // UI
    activeTab: 'sheet',
    filters: { topic: '', difficulty: '', company: '', status: '', search: '', sort: 'number' },
    expandedTopics: {},

    loading: false,
    loadingProblems: false,
    error: null,
  },
  reducers: {
    setActiveTab(state, a) { state.activeTab = a.payload },
    setFilter(state, a) { state.filters = { ...state.filters, ...a.payload } },
    clearFilters(state) { state.filters = { topic: '', difficulty: '', company: '', status: '', search: '', sort: 'number' } },
    toggleTopic(state, a) {
      const t = a.payload
      state.expandedTopics[t] = !state.expandedTopics[t]
    },
    expandAllTopics(state) {
      state.topics.forEach(t => { state.expandedTopics[t.name] = true })
    },
    collapseAllTopics(state) { state.expandedTopics = {} },
    // Optimistic updates
    optimisticToggleSolved(state, a) {
      const id = a.payload
      const updater = p => ({
        isSolved: !p?.isSolved,
        solvedAt: p?.isSolved ? null : new Date().toISOString(),
      })
      state.problems = updateProblemProgress(state.problems, id, updater)
      state.daily = updateProblemProgress(state.daily, id, updater)
    },
    optimisticToggleBookmark(state, a) {
      const id = a.payload
      state.problems = updateProblemProgress(state.problems, id, p => ({ isBookmarked: !p?.isBookmarked }))
    },
  },
  extraReducers: (b) => {
    // Dashboard
    b.addCase(fetchDSADashboard.pending,   s => { s.loading = true })
    b.addCase(fetchDSADashboard.fulfilled, (s, a) => {
      s.loading = false
      s.dashboardStats = a.payload.stats
      s.streak         = a.payload.streak
      s.heatmap        = a.payload.heatmap
      s.topicMap       = a.payload.topicMap
      s.companyStats   = a.payload.companyStats
    })
    b.addCase(fetchDSADashboard.rejected, (s, a) => { s.loading = false; s.error = a.payload })

    // Topics
    b.addCase(fetchDSATopics.fulfilled, (s, a) => { s.topics = a.payload.topics })

    // Problems
    b.addCase(fetchDSAProblems.pending,   s => { s.loadingProblems = true })
    b.addCase(fetchDSAProblems.fulfilled, (s, a) => {
      s.loadingProblems = false
      s.problems      = a.payload.problems
      s.problemsTotal = a.payload.total
    })
    b.addCase(fetchDSAProblems.rejected, s => { s.loadingProblems = false })

    // Daily
    b.addCase(fetchDSADaily.fulfilled, (s, a) => { s.daily = a.payload.daily })

    // Companies
    b.addCase(fetchDSACompanies.fulfilled, (s, a) => { s.companies = a.payload.companies })

    // Bookmarks
    b.addCase(fetchDSABookmarks.fulfilled, (s, a) => { s.bookmarks = a.payload.problems })

    // Revisions
    b.addCase(fetchDSARevisions.fulfilled, (s, a) => { s.revisions = a.payload.problems })

    // Toggle Solved — update both problems list and dashboard stats
    b.addCase(toggleSolved.fulfilled, (s, a) => {
      const problemId = a.payload.problemId || a.meta.arg
      const progress = a.payload.progress
      const patch = (list) => list.map(p => p._id === problemId ? { ...p, progress } : p)
      s.problems = patch(s.problems)
      s.bookmarks = patch(s.bookmarks)
      s.revisions = patch(s.revisions)
      s.daily = patch(s.daily)
    })
    b.addCase(toggleSolved.rejected, (s, a) => {
      // Revert optimistic update (component handles revert)
    })

    // Toggle Bookmark
    b.addCase(toggleBookmark.fulfilled, (s, a) => {
      const problemId = a.payload.problemId || a.meta.arg
      const isBookmarked = a.payload.isBookmarked
      const patch = (list) => updateProblemProgress(list, problemId, p => ({ isBookmarked }))
      s.problems = patch(s.problems)
      s.bookmarks = patch(s.bookmarks)
      s.revisions = patch(s.revisions)
      if (isBookmarked) {
        const prob = s.problems.find(p => p._id === problemId)
        if (prob && !s.bookmarks.some(p => p._id === problemId)) s.bookmarks.push(prob)
      } else {
        s.bookmarks = s.bookmarks.filter(p => p._id !== problemId)
      }
    })

    // Toggle Revision
    b.addCase(toggleRevision.fulfilled, (s, a) => {
      const problemId = a.payload.problemId || a.meta.arg
      const isRevision = a.payload.isRevision
      const patch = (list) => updateProblemProgress(list, problemId, p => ({ isRevision }))
      s.problems = patch(s.problems)
      s.bookmarks = patch(s.bookmarks)
      s.revisions = patch(s.revisions)
      if (isRevision) {
        const prob = s.problems.find(p => p._id === problemId)
        if (prob && !s.revisions.some(p => p._id === problemId)) s.revisions.push(prob)
      } else {
        s.revisions = s.revisions.filter(p => p._id !== problemId)
      }
    })

    // Save Note
    b.addCase(saveNote.fulfilled, (s, a) => {
      const { problemId, notes } = a.payload
      s.problems = updateProblemProgress(s.problems, problemId, p => ({ notes }))
    })
  }
})

export const {
  setActiveTab, setFilter, clearFilters,
  toggleTopic, expandAllTopics, collapseAllTopics,
  optimisticToggleSolved, optimisticToggleBookmark,
} = codingSlice.actions

export default codingSlice.reducer
