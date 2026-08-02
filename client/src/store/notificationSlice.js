import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const fetchNotifications = createAsyncThunk('notifications/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/student/notifications')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id, { rejectWithValue }) => {
  try {
    await api.put(`/student/notifications/${id}/read`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

export const markAllNotificationsRead = createAsyncThunk('notifications/markAllRead', async (_, { rejectWithValue }) => {
  try {
    await api.put('/student/notifications/read-all')
    return true
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: { items: [], unreadCount: 0, loading: false },
  reducers: {
    addNotification(state, action) {
      state.items.unshift(action.payload)
      state.unreadCount += 1
    },
    markAllRead(state) {
      state.items = state.items.map(n => ({ ...n, isRead: true }))
      state.unreadCount = 0
    },
    setNotifications(state, action) {
      state.items = action.payload
      state.unreadCount = action.payload.filter(n => !n.isRead).length
    }
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.pending, (s) => { s.loading = true })
    b.addCase(fetchNotifications.fulfilled, (s, a) => {
      s.loading = false
      s.items = a.payload.notifications || []
      s.unreadCount = a.payload.unreadCount || 0
    })
    b.addCase(fetchNotifications.rejected, (s) => { s.loading = false })
    b.addCase(markNotificationRead.fulfilled, (s, a) => {
      const n = s.items.find(i => i._id === a.payload)
      if (n && !n.isRead) {
        n.isRead = true
        s.unreadCount = Math.max(0, s.unreadCount - 1)
      }
    })
    b.addCase(markAllNotificationsRead.fulfilled, (s) => {
      s.items = s.items.map(n => ({ ...n, isRead: true }))
      s.unreadCount = 0
    })
  }
})

export const { addNotification, markAllRead, setNotifications } = notificationSlice.actions
export default notificationSlice.reducer
