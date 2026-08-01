import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import studentReducer from './studentSlice'
import notificationReducer from './notificationSlice'
import aiReducer from './aiSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    student: studentReducer,
    notifications: notificationReducer,
    ai: aiReducer,
  },
})
