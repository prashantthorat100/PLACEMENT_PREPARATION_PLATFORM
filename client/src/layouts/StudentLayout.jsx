import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchDashboard } from '../store/studentSlice'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import AIChatWidget from '../components/ai/AIChatWidget'
import './StudentLayout.css'

export default function StudentLayout() {
  const dispatch = useDispatch()
  const location = useLocation()

  useEffect(() => { dispatch(fetchDashboard()) }, [dispatch])

  // Don't show floating button on the full AI assistant page
  const isAIPage = location.pathname.includes('/ai-assistant')

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <div className="page-wrapper">
          <Outlet />
        </div>
      </div>

      {/* Floating AI Chat Widget — visible on all pages except the full AI page */}
      {!isAIPage && <AIChatWidget fullPage={false} />}
    </div>
  )
}
