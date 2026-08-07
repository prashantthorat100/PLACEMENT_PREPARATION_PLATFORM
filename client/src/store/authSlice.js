import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../services/api'

export const login = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/login', data)
    localStorage.setItem('token', res.data.token)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed')
  }
})

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/register', data)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed')
  }
})

export const verifyOTP = createAsyncThunk('auth/verifyOTP', async (data, { rejectWithValue }) => {
  try {
    const res = await api.post('/auth/verify-otp', data)
    localStorage.setItem('token', res.data.token)
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid OTP')
  }
})

export const getMe = createAsyncThunk('auth/getMe', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/auth/me')
    return res.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message)
  }
})

const savedToken = localStorage.getItem('token')
const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, token: savedToken, loading: !!savedToken, error: null, pendingUserId: null },
  reducers: {
    logout(state) {
      state.user = null; state.token = null
      localStorage.removeItem('token')
    },
    clearError(state) { state.error = null },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => { s.loading = true; s.error = null })
    b.addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user; s.token = a.payload.token })
    b.addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload })
    b.addCase(register.pending, (s) => { s.loading = true; s.error = null })
    b.addCase(register.fulfilled, (s, a) => { s.loading = false; s.pendingUserId = a.payload.userId })
    b.addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.payload })
    b.addCase(verifyOTP.fulfilled, (s, a) => { s.user = a.payload.user; s.token = a.payload.token; s.pendingUserId = null })
    b.addCase(getMe.pending, (s) => { s.loading = true })
    b.addCase(getMe.fulfilled, (s, a) => { s.loading = false; s.user = a.payload.user })
    b.addCase(getMe.rejected, (s) => { s.loading = false; s.user = null; s.token = null; localStorage.removeItem('token') })
  }
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
