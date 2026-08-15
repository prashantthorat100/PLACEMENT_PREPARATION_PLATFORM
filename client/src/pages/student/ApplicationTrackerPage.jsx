import React, { useState, useEffect } from 'react';
import {
  Plus, Building2, Briefcase, Calendar, ExternalLink, Trash2,
  Edit3, ChevronDown, CheckCircle2, XCircle, Clock, ArrowRight,
  FileText, DollarSign, MapPin, X, Save
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './ApplicationTrackerPage.css';

const STATUS_PIPELINE = [
  { key: 'Interested', label: 'Interested', color: '#64748b', icon: '📌' },
  { key: 'Applied', label: 'Applied', color: '#06b6d4', icon: '📤' },
  { key: 'OA', label: 'Online Assessment', color: '#f59e0b', icon: '💻' },
  { key: 'Interview', label: 'Interview', color: '#06b6d4', icon: '🎙️' },
  { key: 'Offer', label: 'Offer', color: '#10b981', icon: '🎉' },
  { key: 'Rejected', label: 'Rejected', color: '#ef4444', icon: '❌' },
];

const EMPTY_FORM = {
  companyName: '', jobTitle: '', jobLink: '', salary: '',
  location: '', status: 'Interested', deadline: '', notes: ''
};

export default function ApplicationTrackerPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [expandedApp, setExpandedApp] = useState(null);

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/student/applications');
      if (res.data.success) {
        setApplications(res.data.applications || []);
      }
    } catch (err) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.jobTitle.trim()) {
      toast.error('Company name and job title are required');
      return;
    }
    setIsSaving(true);
    try {
      if (editingApp) {
        const res = await api.put(`/student/applications/${editingApp._id}`, {
          ...form,
          companyName: form.companyName.trim(),
          jobTitle: form.jobTitle.trim(),
        });
        if (res.data.success) {
          setApplications(prev => prev.map(a => a._id === editingApp._id ? res.data.application : a));
          toast.success('Application updated!');
        }
      } else {
        const res = await api.post('/student/applications', {
          ...form,
          companyName: form.companyName.trim(),
          jobTitle: form.jobTitle.trim(),
        });
        if (res.data.success) {
          setApplications(prev => [res.data.application, ...prev]);
          toast.success('Application added to tracker!');
          // Log activity
          await api.post('/student/activity', {
            activityType: 'study_session',
            count: 0,
            details: `Applied to ${form.companyName}`
          });
        }
      }
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save application');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    const previous = applications;
    // Optimistic removal
    setApplications(prev => prev.filter(a => a._id !== id));
    try {
      await api.delete(`/student/applications/${id}`);
      toast.success('Application removed');
    } catch (err) {
      // Rollback on failure
      setApplications(previous);
      toast.error(err.response?.data?.message || 'Failed to delete application');
    }
  };

  const handleStatusChange = async (app, newStatus) => {
    try {
      const res = await api.put(`/student/applications/${app._id}`, { status: newStatus });
      if (res.data.success) {
        setApplications(prev => prev.map(a => a._id === app._id ? { ...a, status: newStatus } : a));
        toast.success(`Status updated to ${newStatus}`);
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const openEdit = (app) => {
    setEditingApp(app);
    setForm({
      companyName: app.companyName || app.companyId?.name || '',
      jobTitle: app.jobTitle || '',
      jobLink: app.jobLink || '',
      salary: app.salary || '',
      location: app.location || '',
      status: app.status || 'Interested',
      deadline: app.deadline ? app.deadline.split('T')[0] : '',
      notes: app.notes || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingApp(null);
    setShowForm(false);
  };

  // Stats
  const stats = STATUS_PIPELINE.map(s => ({
    ...s,
    count: applications.filter(a => a.status === s.key).length
  }));

  const filtered = activeFilter === 'All'
    ? applications
    : applications.filter(a => a.status === activeFilter);

  const getStatusConfig = (status) => STATUS_PIPELINE.find(s => s.key === status) || STATUS_PIPELINE[0];

  if (loading) {
    return (
      <div className="tracker-loading">
        <div className="spinner animate-spin" />
        <p>Loading your applications...</p>
      </div>
    );
  }

  return (
    <div className="tracker-page animate-fade-in">
      {/* Header */}
      <div className="tracker-header">
        <div>
          <h1>Application Tracker</h1>
          <p className="tracker-sub">Track every application through your placement journey</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus size={16} /> Add Application
        </button>
      </div>

      {/* Stats Pipeline */}
      <div className="tracker-pipeline">
        <div
          className={`pipeline-chip ${activeFilter === 'All' ? 'active' : ''}`}
          onClick={() => setActiveFilter('All')}
        >
          <span className="pipeline-count">{applications.length}</span>
          <span>All</span>
        </div>
        {stats.map(s => (
          <div
            key={s.key}
            className={`pipeline-chip ${activeFilter === s.key ? 'active' : ''}`}
            style={{ '--chip-color': s.color }}
            onClick={() => setActiveFilter(s.key)}
          >
            <span className="pipeline-emoji">{s.icon}</span>
            <span className="pipeline-count" style={{ color: s.color }}>{s.count}</span>
            <span className="pipeline-label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Application List */}
      <div className="tracker-list">
        {filtered.length === 0 ? (
          <div className="tracker-empty card">
            <Building2 size={48} className="empty-icon" />
            <h3>No applications {activeFilter !== 'All' ? `in "${activeFilter}"` : 'tracked yet'}</h3>
            <p>Start tracking your job applications to stay organized during placements</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Add Your First Application
            </button>
          </div>
        ) : (
          filtered.map(app => {
            const sc = getStatusConfig(app.status);
            const isExpanded = expandedApp === app._id;
            const companyName = app.companyName || app.companyId?.name || 'Company';
            const daysLeft = app.deadline
              ? Math.ceil((new Date(app.deadline) - new Date()) / (1000 * 60 * 60 * 24))
              : null;

            return (
              <div key={app._id} className="app-card card">
                <div className="app-card-main" onClick={() => setExpandedApp(isExpanded ? null : app._id)}>
                  <div className="app-company-logo">
                    {app.companyId?.logo ? (
                      <img src={app.companyId.logo} alt={companyName} />
                    ) : (
                      <span>{companyName[0]?.toUpperCase()}</span>
                    )}
                  </div>
                  <div className="app-info">
                    <h4 className="app-company">{companyName}</h4>
                    <p className="app-role">{app.jobTitle || 'Software Engineer'}</p>
                    <div className="app-meta">
                      {app.location && <span><MapPin size={11} /> {app.location}</span>}
                      {app.salary && <span><DollarSign size={11} /> {app.salary}</span>}
                      {daysLeft !== null && (
                        <span className={daysLeft < 3 ? 'deadline-urgent' : ''}>
                          <Calendar size={11} /> {daysLeft > 0 ? `${daysLeft}d left` : daysLeft === 0 ? 'Due today!' : 'Past deadline'}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="app-card-right">
                    <span className="app-status-pill" style={{ background: `${sc.color}22`, color: sc.color, borderColor: `${sc.color}44` }}>
                      {sc.icon} {sc.label}
                    </span>
                    <div className="app-actions" onClick={e => e.stopPropagation()}>
                      <button className="app-action-btn" onClick={() => openEdit(app)} title="Edit">
                        <Edit3 size={14} />
                      </button>
                      <button className="app-action-btn danger" onClick={() => handleDelete(app._id)} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded: Status Pipeline + Notes */}
                {isExpanded && (
                  <div className="app-card-expanded">
                    <div className="status-stepper">
                      {STATUS_PIPELINE.filter(s => s.key !== 'Rejected').map((s, i) => {
                        const pipelineKeys = STATUS_PIPELINE.filter(x => x.key !== 'Rejected').map(x => x.key);
                        const currentIdx = pipelineKeys.indexOf(app.status);
                        const stepIdx = pipelineKeys.indexOf(s.key);
                        const isDone = stepIdx <= currentIdx;
                        const isActive = stepIdx === currentIdx;
                        return (
                          <React.Fragment key={s.key}>
                            <button
                              className={`stepper-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
                              onClick={() => handleStatusChange(app, s.key)}
                              style={{ '--step-color': s.color }}
                            >
                              <div className="stepper-dot">{isDone ? '✓' : i + 1}</div>
                              <span>{s.label}</span>
                            </button>
                            {i < pipelineKeys.length - 1 && (
                              <div className={`stepper-line ${stepIdx < currentIdx ? 'done' : ''}`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                    <div className="app-expanded-meta">
                      {app.jobLink && (
                        <a href={app.jobLink} target="_blank" rel="noopener noreferrer" className="app-link-btn">
                          <ExternalLink size={13} /> View Job Posting
                        </a>
                      )}
                      {app.notes && (
                        <div className="app-notes">
                          <FileText size={13} /> <span>{app.notes}</span>
                        </div>
                      )}
                      <button
                        className="reject-btn"
                        onClick={() => handleStatusChange(app, app.status === 'Rejected' ? 'Applied' : 'Rejected')}
                      >
                        {app.status === 'Rejected' ? '↩ Restore' : '✗ Mark Rejected'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-card card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingApp ? 'Edit Application' : 'Track New Application'}</h3>
              <button className="modal-close" onClick={resetForm}><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} className="app-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Company Name *</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={e => setForm(p => ({ ...p, companyName: e.target.value }))}
                    placeholder="e.g. Google, TCS"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Job Title *</label>
                  <input
                    type="text"
                    value={form.jobTitle}
                    onChange={e => setForm(p => ({ ...p, jobTitle: e.target.value }))}
                    placeholder="e.g. Software Engineer Intern"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Job Link</label>
                  <input
                    type="url"
                    value={form.jobLink}
                    onChange={e => setForm(p => ({ ...p, jobLink: e.target.value }))}
                    placeholder="https://careers.company.com/..."
                  />
                </div>
                <div className="form-group">
                  <label>Expected CTC / Salary</label>
                  <input
                    type="text"
                    value={form.salary}
                    onChange={e => setForm(p => ({ ...p, salary: e.target.value }))}
                    placeholder="e.g. ₹12 LPA, ₹40k/month"
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={e => setForm(p => ({ ...p, location: e.target.value }))}
                    placeholder="Bangalore, Remote, Hyderabad"
                  />
                </div>
                <div className="form-group">
                  <label>Application Deadline</label>
                  <input
                    type="date"
                    value={form.deadline}
                    onChange={e => setForm(p => ({ ...p, deadline: e.target.value }))}
                  />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Current Status</label>
                  <div className="status-selector">
                    {STATUS_PIPELINE.map(s => (
                      <button
                        key={s.key}
                        type="button"
                        className={`status-chip ${form.status === s.key ? 'selected' : ''}`}
                        style={{ '--chip-col': s.color }}
                        onClick={() => setForm(p => ({ ...p, status: s.key }))}
                      >
                        {s.icon} {s.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                    placeholder="Interview date, referral contact, OA details..."
                    rows={3}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={resetForm}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  <Save size={15} /> {isSaving ? 'Saving...' : editingApp ? 'Update Application' : 'Add to Tracker'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
