import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const fetchDashboard = createAsyncThunk('student/dashboard', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/student/dashboard')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const fetchProfile = createAsyncThunk('student/profile', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/student/profile')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const updateProfile = createAsyncThunk('student/updateProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await api.put('/student/profile', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const studentSlice = createSlice({
  name: 'student',
  initialState: { 
    profile: null, 
    stats: null, 
    applications: [], 
    heatmapData: {},
    weeklyProgress: [],
    dsaTopics: [],
    todayTodos: [],
    upcomingEvents: [],
    loading: false, 
    error: null 
  },
  reducers: {
    toggleTodoState(state, action) {
      const todo = state.todayTodos.find(t => t._id === action.payload);
      if (todo) {
        todo.completed = !todo.completed;
      }
    }
  },
  extraReducers: (b) => {
    b.addCase(fetchDashboard.pending, (s) => { s.loading = true })
    b.addCase(fetchDashboard.fulfilled, (s, a) => {
      s.loading = false
      s.profile = a.payload.student
      s.stats = a.payload.stats
      s.applications = a.payload.applications
      s.heatmapData = a.payload.heatmapData || {}
      s.weeklyProgress = a.payload.weeklyProgress || []
      s.dsaTopics = a.payload.dsaTopics || []
      s.todayTodos = a.payload.todayTodos || []
      s.upcomingEvents = a.payload.upcomingEvents || []
    })
    b.addCase(fetchDashboard.rejected, (s, a) => { s.loading = false; s.error = a.payload })
    b.addCase(fetchProfile.fulfilled, (s, a) => { s.profile = a.payload.student })
    b.addCase(updateProfile.fulfilled, (s, a) => { s.profile = a.payload.student })
  }
})

export const { toggleTodoState } = studentSlice.actions
export default studentSlice.reducer
