import { Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchDashboard } from '../store/studentSlice'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import './StudentLayout.css'

export default function StudentLayout() {
  const dispatch = useDispatch()
  useEffect(() => { dispatch(fetchDashboard()) }, [dispatch])

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Topbar />
        <div className="page-wrapper">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
