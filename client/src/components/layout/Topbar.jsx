import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { Bell, Search, Moon, Sun } from 'lucide-react'
import { markAllRead } from '../../store/notificationSlice'
import './Topbar.css'

export default function Topbar() {
  const { user } = useSelector(s => s.auth)
  const { unreadCount, items } = useSelector(s => s.notifications)
  const dispatch = useDispatch()
  const [showNotifs, setShowNotifs] = useState(false)

  return (
    <header className="topbar">
      <div className="topbar-search">
        <Search size={16} className="search-icon" />
        <input type="text" placeholder="Search problems, companies, resources..." id="topbar-search" />
      </div>
      <div className="topbar-actions">
        <div className="notif-wrapper">
          <button className="icon-btn" onClick={() => { setShowNotifs(!showNotifs); dispatch(markAllRead()) }}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
          </button>
          {showNotifs && (
            <div className="notif-dropdown">
              <p className="notif-title">Notifications</p>
              {items.length === 0
                ? <p className="notif-empty">No notifications</p>
                : items.slice(0, 5).map((n, i) => (
                    <div key={i} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                      <p className="notif-msg">{n.title}</p>
                      <p className="notif-sub">{n.message}</p>
                    </div>
                  ))}
            </div>
          )}
        </div>
        <div className="topbar-user">
          <div className="avatar-sm-placeholder">{user?.name?.[0]}</div>
          <span className="topbar-username">{user?.name?.split(' ')[0]}</span>
        </div>
      </div>
    </header>
  )
}
