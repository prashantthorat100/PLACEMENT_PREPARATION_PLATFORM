import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

// Generate a new session ID on store init (persisted per tab)
const initialSessionId = crypto.randomUUID()

// Fetch all sessions for the sidebar
export const fetchSessions = createAsyncThunk('ai/fetchSessions', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/ai/sessions')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

// Load history for a specific session
export const loadSession = createAsyncThunk('ai/loadSession', async (sessionId, { rejectWithValue }) => {
  try {
    const res = await api.get(`/ai/history/${sessionId}`)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

// Clear a specific session
export const clearSession = createAsyncThunk('ai/clearSession', async (sessionId, { rejectWithValue }) => {
  try {
    await api.delete(`/ai/history/${sessionId}`)
    return { sessionId }
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    sessionId: initialSessionId,
    messages: [],
    sessions: [],
    isStreaming: false,
    streamingText: '',
    error: null,
    sessionsLoading: false,
  },
  reducers: {
    newSession(state) {
      state.sessionId = crypto.randomUUID()
      state.messages = []
      state.streamingText = ''
      state.isStreaming = false
    },
    setSessionId(state, action) {
      state.sessionId = action.payload
    },
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload, createdAt: new Date().toISOString() })
    },
    startStreaming(state) {
      state.isStreaming = true
      state.streamingText = ''
    },
    appendStreamChunk(state, action) {
      state.streamingText += action.payload
    },
    finishStreaming(state) {
      if (state.streamingText) {
        state.messages.push({ role: 'assistant', content: state.streamingText, createdAt: new Date().toISOString() })
      }
      state.isStreaming = false
      state.streamingText = ''
    },
    setError(state, action) {
      state.error = action.payload
      state.isStreaming = false
      state.streamingText = ''
    },
    clearError(state) {
      state.error = null
    },
    removeLastAssistantMessage(state) {
      // Used for regenerate — remove last assistant msg from UI
      for (let i = state.messages.length - 1; i >= 0; i--) {
        if (state.messages[i].role === 'assistant') {
          state.messages.splice(i, 1)
          break
        }
      }
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchSessions.pending, (s) => { s.sessionsLoading = true })
    b.addCase(fetchSessions.fulfilled, (s, a) => {
      s.sessionsLoading = false
      s.sessions = a.payload.sessions || []
    })
    b.addCase(fetchSessions.rejected, (s) => { s.sessionsLoading = false })

    b.addCase(loadSession.fulfilled, (s, a) => {
      s.sessionId = a.payload.sessionId
      s.messages = a.payload.messages || []
      s.streamingText = ''
      s.isStreaming = false
    })

    b.addCase(clearSession.fulfilled, (s, a) => {
      s.sessions = s.sessions.filter(sess => sess._id !== a.payload.sessionId)
      if (s.sessionId === a.payload.sessionId) {
        s.messages = []
        s.sessionId = crypto.randomUUID()
      }
    })
  },
})

export const {
  newSession,
  setSessionId,
  addUserMessage,
  startStreaming,
  appendStreamChunk,
  finishStreaming,
  setError,
  clearError,
  removeLastAssistantMessage,
} = aiSlice.actions

export default aiSlice.reducer
