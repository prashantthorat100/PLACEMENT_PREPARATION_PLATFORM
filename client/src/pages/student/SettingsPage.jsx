import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  Lock, Bell, User, Shield, Eye, EyeOff, Save,
  Check, LogOut, Palette, Moon, Volume2, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { logout } from '../../store/authSlice';
import './SettingsPage.css';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);
  const [activeTab, setActiveTab] = useState('account');

  // Password Change
  const [pwForm, setPwForm] = useState({ current: '', newPw: '', confirm: '' });
  const [showPw, setShowPw] = useState({ current: false, newPw: false, confirm: false });
  const [isSavingPw, setIsSavingPw] = useState(false);

  // Notification prefs (stored locally)
  const [notifPrefs, setNotifPrefs] = useState({
    emailDeadlines: true,
    emailMockInterview: true,
    emailAchievements: false,
    browserAlerts: true,
  });
  const [savedNotif, setSavedNotif] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPw !== pwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPw.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setIsSavingPw(true);
    try {
      const res = await api.put('/auth/change-password', {
        currentPassword: pwForm.current,
        newPassword: pwForm.newPw
      });
      if (res.data.success) {
        toast.success('Password changed successfully!');
        setPwForm({ current: '', newPw: '', confirm: '' });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setIsSavingPw(false);
    }
  };

  const handleSaveNotifications = () => {
    // Save to localStorage for now (backend can be integrated)
    localStorage.setItem('notifPrefs', JSON.stringify(notifPrefs));
    setSavedNotif(true);
    toast.success('Notification preferences saved!');
    setTimeout(() => setSavedNotif(false), 2000);
  };

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = '/login';
  };

  const tabs = [
    { key: 'account', label: 'Account', icon: <User size={16} /> },
    { key: 'password', label: 'Password', icon: <Lock size={16} /> },
    { key: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
    { key: 'privacy', label: 'Privacy', icon: <Shield size={16} /> },
  ];

  return (
    <div className="settings-page animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1>Settings</h1>
        <p style={{ color: 'var(--text3)', fontSize: '0.85rem' }}>Manage your account preferences and security</p>
      </div>

      <div className="settings-layout">
        {/* Sidebar Tabs */}
        <div className="settings-sidebar">
          {tabs.map(t => (
            <button
              key={t.key}
              className={`settings-tab-btn ${activeTab === t.key ? 'active' : ''}`}
              onClick={() => setActiveTab(t.key)}
            >
              {t.icon} {t.label}
            </button>
          ))}
          <div className="settings-sidebar-divider" />
          <button className="settings-tab-btn logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Content */}
        <div className="settings-content card">
          {/* ACCOUNT TAB */}
          {activeTab === 'account' && (
            <div className="settings-section">
              <h3>Account Information</h3>
              <div className="account-info-grid">
                <div className="account-field">
                  <label>Full Name</label>
                  <div className="account-value">{user?.name || '—'}</div>
                  <span className="field-hint">To change your name, contact support.</span>
                </div>
                <div className="account-field">
                  <label>Email Address</label>
                  <div className="account-value">{user?.email || '—'}</div>
                </div>
                <div className="account-field">
                  <label>Account Role</label>
                  <div className="account-value">
                    <span className="role-pill-settings">{user?.role || 'student'}</span>
                  </div>
                </div>
                <div className="account-field">
                  <label>Account Status</label>
                  <div className="account-value">
                    <span className="status-pill-active">✓ Verified &amp; Active</span>
                  </div>
                </div>
              </div>

              <div className="danger-zone">
                <h4>⚠️ Danger Zone</h4>
                <p>These actions are irreversible. Please proceed with caution.</p>
                <button
                  className="btn-danger-outline"
                  onClick={() => toast.error('Please contact support to delete your account.')}
                >
                  Delete Account
                </button>
              </div>
            </div>
          )}

          {/* PASSWORD TAB */}
          {activeTab === 'password' && (
            <div className="settings-section">
              <h3>Change Password</h3>
              <p className="settings-desc">Use a strong password of at least 8 characters with a mix of letters and numbers.</p>

              <form onSubmit={handleChangePassword} className="password-form">
                {[
                  { field: 'current', label: 'Current Password', placeholder: 'Enter current password' },
                  { field: 'newPw', label: 'New Password', placeholder: 'Minimum 6 characters' },
                  { field: 'confirm', label: 'Confirm New Password', placeholder: 'Repeat new password' },
                ].map(({ field, label, placeholder }) => (
                  <div className="form-group" key={field}>
                    <label>{label}</label>
                    <div className="pw-input-wrapper">
                      <input
                        type={showPw[field] ? 'text' : 'password'}
                        value={pwForm[field]}
                        onChange={e => setPwForm(p => ({ ...p, [field]: e.target.value }))}
                        placeholder={placeholder}
                      />
                      <button
                        type="button"
                        className="pw-toggle"
                        onClick={() => setShowPw(p => ({ ...p, [field]: !p[field] }))}
                      >
                        {showPw[field] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                ))}

                <button type="submit" className="btn btn-primary" disabled={isSavingPw}>
                  <Save size={15} /> {isSavingPw ? 'Changing...' : 'Change Password'}
                </button>
              </form>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h3>Notification Preferences</h3>
              <p className="settings-desc">Choose which notifications you want to receive.</p>

              <div className="notif-pref-list">
                {[
                  { key: 'emailDeadlines', label: 'Application Deadlines', desc: 'Email alerts when a company deadline is approaching', icon: <Mail size={16} /> },
                  { key: 'emailMockInterview', label: 'Mock Interview Reminders', desc: 'Scheduled interview practice reminders', icon: <Bell size={16} /> },
                  { key: 'emailAchievements', label: 'Achievement Unlocks', desc: 'Get notified when you earn a new badge or level up', icon: <Bell size={16} /> },
                  { key: 'browserAlerts', label: 'Browser Notifications', desc: 'Show browser push notifications', icon: <Volume2 size={16} /> },
                ].map(({ key, label, desc, icon }) => (
                  <div className="notif-pref-item" key={key}>
                    <div className="notif-pref-left">
                      <div className="notif-pref-icon">{icon}</div>
                      <div>
                        <p className="notif-pref-label">{label}</p>
                        <p className="notif-pref-desc">{desc}</p>
                      </div>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={notifPrefs[key]}
                        onChange={() => setNotifPrefs(p => ({ ...p, [key]: !p[key] }))}
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                ))}
              </div>

              <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={handleSaveNotifications}>
                {savedNotif ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Preferences</>}
              </button>
            </div>
          )}

          {/* PRIVACY TAB */}
          {activeTab === 'privacy' && (
            <div className="settings-section">
              <h3>Privacy & Data</h3>
              <div className="privacy-section">
                <div className="privacy-item">
                  <div className="privacy-icon"><Shield size={18} /></div>
                  <div>
                    <p className="privacy-label">Profile Visibility</p>
                    <p className="privacy-desc">Your profile is visible to faculty and administrators of your college.</p>
                  </div>
                  <span className="privacy-status visible">Visible</span>
                </div>
                <div className="privacy-item">
                  <div className="privacy-icon"><Shield size={18} /></div>
                  <div>
                    <p className="privacy-label">Data Storage</p>
                    <p className="privacy-desc">All your data is stored securely in our encrypted MongoDB database.</p>
                  </div>
                  <span className="privacy-status secure">Secure</span>
                </div>
                <div className="privacy-item">
                  <div className="privacy-icon"><Shield size={18} /></div>
                  <div>
                    <p className="privacy-label">AI Conversations</p>
                    <p className="privacy-desc">Your chat history is private and not used to train AI models.</p>
                  </div>
                  <span className="privacy-status private">Private</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
