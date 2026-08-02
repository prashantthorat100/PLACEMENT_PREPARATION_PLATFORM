import { useState, useEffect, useRef } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Bell, Search, CheckCheck, X, Info, Award, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  fetchNotifications,
  markNotificationRead,
  markAllNotificationsRead
} from '../../store/notificationSlice'
import './Topbar.css'

const getNotifIcon = (type) => {
  if (type === 'achievement') return <Award size={14} className="notif-icon-award" />
  if (type === 'warning') return <AlertTriangle size={14} className="notif-icon-warn" />
  return <Info size={14} className="notif-icon-info" />
}

const timeAgo = (dateStr) => {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export default function Topbar() {
  const { user } = useSelector(s => s.auth)
  const { unreadCount, items } = useSelector(s => s.notifications)
  const dispatch = useDispatch()
  const [showNotifs, setShowNotifs] = useState(false)
  const panelRef = useRef(null)

  // Fetch notifications once on mount
  useEffect(() => {
    dispatch(fetchNotifications())
  }, [dispatch])

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setShowNotifs(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleMarkAll = () => {
    dispatch(markAllNotificationsRead())
  }

  const handleMarkOne = (id) => {
    dispatch(markNotificationRead(id))
  }

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={16} className="search-icon" />
        <input type="text" placeholder="Search problems, companies, resources..." id="topbar-search" />
      </div>

      <div className="topbar-actions">
        {/* Notifications */}
        <div className="notif-wrapper" ref={panelRef}>
          <button
            className="icon-btn notif-btn"
            id="notifications-btn"
            onClick={() => setShowNotifs(prev => !prev)}
            title="Notifications"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {showNotifs && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <p className="notif-title">Notifications</p>
                {unreadCount > 0 && (
                  <button className="notif-mark-all" onClick={handleMarkAll} title="Mark all as read">
                    <CheckCheck size={14} /> All read
                  </button>
                )}
              </div>

              <div className="notif-list">
                {items.length === 0 ? (
                  <div className="notif-empty">
                    <Bell size={24} className="empty-bell" />
                    <p>No notifications yet</p>
                    <span>We'll notify you when something happens</span>
                  </div>
                ) : (
                  items.slice(0, 8).map((n) => (
                    <div
                      key={n._id}
                      className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                      onClick={() => !n.isRead && handleMarkOne(n._id)}
                    >
                      <div className="notif-item-icon">
                        {getNotifIcon(n.type)}
                      </div>
                      <div className="notif-item-body">
                        <p className="notif-msg">{n.title}</p>
                        <p className="notif-sub">{n.message}</p>
                        <span className="notif-time">{timeAgo(n.createdAt)}</span>
                      </div>
                      {!n.isRead && <div className="notif-unread-dot" />}
                    </div>
                  ))
                )}
              </div>

              {items.length > 8 && (
                <div className="notif-footer">
                  <Link to="/student/dashboard" onClick={() => setShowNotifs(false)}>
                    View all notifications
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="topbar-user">
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} className="avatar-sm-img" />
          ) : (
            <div className="avatar-sm-placeholder">{user?.name?.[0] || 'S'}</div>
          )}
          <span className="topbar-username">{user?.name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  )
}
