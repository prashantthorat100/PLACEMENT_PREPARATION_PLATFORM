import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  TrendingUp, FileText, Flame, Building2, Video, Code2, 
  BookOpen, Target, Zap, ChevronRight, Sparkles, CheckSquare, 
  Square, Calendar, Award, Compass, Plus, Clock 
} from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

import { fetchDashboard, toggleTodoState } from '../../store/studentSlice';
import api from '../../services/api';
import OnboardingCard from '../../components/dashboard/OnboardingCard';
import ActivityHeatmap from '../../components/dashboard/ActivityHeatmap';
import './DashboardPage.css';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { 
    stats, 
    profile, 
    applications, 
    notifications, 
    heatmapData, 
    weeklyProgress, 
    dsaTopics, 
    todayTodos, 
    upcomingEvents,
    loading 
  } = useSelector(s => s.student);
  
  const { user } = useSelector(s => s.auth);
  const [todoInput, setTodoInput] = useState('');
  const [isSubmittingTodo, setIsSubmittingTodo] = useState(false);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  // Handle marking todo completed
  const handleToggleTodo = async (todoId, currentStatus) => {
    try {
      // Optimistic update
      dispatch(toggleTodoState(todoId));
      
      const res = await api.put(`/todos/${todoId}`, { completed: !currentStatus });
      if (res.data.success) {
        // Log activity if completed to feed the heatmap
        if (!currentStatus) {
          await api.post('/student/activity', {
            activityType: 'study_session',
            count: 1,
            details: `Completed task: ${res.data.todo.title}`
          });
        }
        dispatch(fetchDashboard());
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
      // Revert state if failed
      dispatch(toggleTodoState(todoId));
    }
  };

  // Quick add todo task
  const handleAddTodo = async (e) => {
    e.preventDefault();
    if (!todoInput.trim() || isSubmittingTodo) return;

    setIsSubmittingTodo(true);
    try {
      const res = await api.post('/todos', { title: todoInput.trim() });
      if (res.data.success) {
        setTodoInput('');
        toast.success('Task added successfully');
        dispatch(fetchDashboard());
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add task');
    } finally {
      setIsSubmittingTodo(false);
    }
  };

  // Determine if student is a new user with zero stats
  const isNewUser = 
    !stats || (
      (stats.codingSolved || 0) === 0 && 
      (stats.xp || 0) === 0 && 
      (stats.companiesApplied || 0) === 0 && 
      (stats.mockInterviewsDone || 0) === 0 &&
      (stats.profileCompletion || 0) < 30
    );

  if (loading && !stats) {
    return (
      <div className="dashboard-loading">
        <div className="spinner animate-spin" />
        <p>Loading your student dashboard...</p>
      </div>
    );
  }

  // Calculate total coding study hours from weekly progress
  const totalWeeklyHours = weeklyProgress?.reduce((acc, curr) => acc + (curr.hours || 0), 0) || 0;

  const topCards = [
    { 
      icon: Target, 
      label: 'Placement Readiness', 
      value: stats?.placementReadiness ? `${stats.placementReadiness}%` : '0%', 
      color: 'var(--primary)',
      sub: stats?.placementReadiness ? 'Ready for companies' : 'Setup target companies' 
    },
    { 
      icon: FileText, 
      label: 'Resume Score', 
      value: stats?.resumeScore ? `${stats.resumeScore}/100` : 'Not Generated Yet', 
      color: 'var(--secondary)',
      sub: stats?.resumeScore ? 'ATS Verified' : 'Upload your first resume' 
    },
    { 
      icon: Flame, 
      label: 'Day Streak', 
      value: stats?.streak ? `${stats.streak} Days` : '0 Days', 
      color: 'var(--warning)',
      sub: stats?.streak > 0 ? 'Consistency is key!' : 'Log in tomorrow to start' 
    },
    { 
      icon: Building2, 
      label: 'Applications', 
      value: stats?.companiesApplied || 0, 
      color: 'var(--accent)',
      sub: `${stats?.companiesApplied || 0} active roles` 
    },
    { 
      icon: Video, 
      label: 'Mock Interviews', 
      value: stats?.mockInterviewsDone || 0, 
      color: 'var(--success)',
      sub: 'Practice makes perfect' 
    },
    { 
      icon: Code2, 
      label: 'Problems Solved', 
      value: stats?.codingSolved || 0, 
      color: 'var(--danger)',
      sub: 'DSA problems complete' 
    },
    { 
      icon: BookOpen, 
      label: 'CGPA Score', 
      value: stats?.cgpa ? stats.cgpa.toFixed(2) : '0.00', 
      color: 'var(--teal-sky)',
      sub: `Profile CGPA` 
    },
    { 
      icon: Zap, 
      label: 'Preparation XP', 
      value: stats?.xp || 0, 
      color: 'var(--mint)',
      sub: `Level ${stats?.level || 1}` 
    },
  ];

  return (
    <div className="dashboard animate-fade-in">
      {/* Header */}
      <div className="dash-header">
        <div>
          <h1>Good morning, {user?.name?.split(' ')[0] || 'Student'} 👋</h1>
          <p className="dash-sub">
            {profile?.college || 'No College Selected'} • {profile?.branch || 'Choose Branch'} Year {profile?.year || '1'}
          </p>
        </div>
        <div className="dash-header-actions">
          <Link to="/student/ai-assistant" className="btn btn-primary btn-sm">
            <Sparkles size={14} /> Ask Career AI
          </Link>
        </div>
      </div>

      {/* Onboarding Section for New Users */}
      {isNewUser && <OnboardingCard profile={profile} stats={stats} />}

      {/* Top Cards Row */}
      <div className="top-cards">
        {topCards.map(({ icon: Icon, label, value, color, sub }) => (
          <div className="top-card" key={label}>
            <div className="top-card-icon" style={{ background: `color-mix(in srgb, ${color} 14%, transparent)` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div className="top-card-info">
              <p className="top-card-label">{label}</p>
              <p className="top-card-value">{value}</p>
              <p className="top-card-sub">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="charts-row">
        {/* Weekly Study Hours */}
        <div className="card chart-card">
          <div className="card-header">
            <h3>Weekly Learning Hours</h3>
            <span className="badge badge-primary">{totalWeeklyHours} hrs total</span>
          </div>
          {totalWeeklyHours === 0 ? (
            <div className="chart-empty-state">
              <Clock size={32} className="empty-icon" />
              <p>No learning hours recorded yet.</p>
              <span>Complete study tasks to see metrics.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={weeklyProgress}>
                <defs>
                  <linearGradient id="hoursGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary-light)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--primary-light)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: 'var(--card2)', border: 'none', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} />
                <Area type="monotone" dataKey="hours" stroke="var(--primary-light)" fill="url(#hoursGrad)" strokeWidth={2} dot={false} name="Hours" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* DSA Topic Chart */}
        <div className="card chart-card">
          <div className="card-header">
            <h3>Top DSA Topics Solved</h3>
            <span className="badge badge-cyan">Real Submissions</span>
          </div>
          {dsaTopics.length === 0 ? (
            <div className="chart-empty-state">
              <Code2 size={32} className="empty-icon" />
              <p>No coding problems solved yet.</p>
              <Link to="/student/coding" className="btn btn-ghost btn-sm" style={{ marginTop: '0.5rem' }}>Solve Problems</Link>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={dsaTopics}>
                <XAxis dataKey="topic" tick={{ fill: 'var(--text3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: 'var(--card2)', border: 'none', borderRadius: 8, color: 'var(--text)', fontSize: 12 }} />
                <Bar dataKey="solved" radius={[4, 4, 0, 0]} name="Solved">
                  {dsaTopics.map((_, i) => (
                    <Cell key={i} fill={['var(--primary)','var(--secondary)','var(--accent)','var(--success)','var(--warning)','var(--danger)'][i % 6]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Coding Activity Heatmap */}
      <ActivityHeatmap heatmapData={heatmapData} />

      {/* Bottom Grid: Tasks, Deadlines, Applications */}
      <div className="bottom-row">
        {/* Today's Tasks Widget */}
        <div className="card tasks-card">
          <div className="card-header">
            <h3>Today's Tasks</h3>
            <span className="badge badge-success">
              {todayTodos.filter(t => t.completed).length}/{todayTodos.length} done
            </span>
          </div>
          <form onSubmit={handleAddTodo} className="quick-task-form">
            <input 
              type="text" 
              placeholder="Add a new quick task..." 
              value={todoInput}
              onChange={e => setTodoInput(e.target.value)}
              disabled={isSubmittingTodo}
            />
            <button type="submit" disabled={!todoInput.trim() || isSubmittingTodo}>
              <Plus size={16} />
            </button>
          </form>
          <div className="tasks-list">
            {todayTodos.length === 0 ? (
              <div className="widget-empty">
                <CheckSquare size={24} className="empty-icon" />
                <p>All clean! No tasks left for today.</p>
              </div>
            ) : (
              todayTodos.map((todo) => (
                <div 
                  key={todo._id} 
                  className={`task-item ${todo.completed ? 'done' : ''}`}
                  onClick={() => handleToggleTodo(todo._id, todo.completed)}
                >
                  <div className="task-checkbox-wrapper">
                    {todo.completed ? (
                      <CheckSquare className="task-check checked" size={18} />
                    ) : (
                      <Square className="task-check" size={18} />
                    )}
                  </div>
                  <span className="task-text">{todo.title}</span>
                  <span className={`priority-indicator priority-${todo.priority.toLowerCase()}`}>
                    {todo.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Deadlines Widget */}
        <div className="card events-card">
          <div className="card-header">
            <h3>Upcoming Deadlines</h3>
            <Calendar size={18} style={{ color: 'var(--text3)' }} />
          </div>
          <div className="events-list">
            {upcomingEvents.length === 0 ? (
              <div className="widget-empty">
                <Calendar size={24} className="empty-icon" />
                <p>No upcoming application deadlines.</p>
              </div>
            ) : (
              upcomingEvents.map((ev, idx) => (
                <div key={idx} className="event-item">
                  <div className={`event-dot event-${ev.type}`} />
                  <div>
                    <p className="event-title">{ev.title}</p>
                    <p className="event-date">{ev.date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Applications Tracker */}
        <div className="card news-card">
          <div className="card-header">
            <h3>Recent Applications</h3>
            <Link to="/student/tracker" className="btn btn-ghost btn-sm">Track All</Link>
          </div>
          <div className="applications-tracker-list">
            {applications.length === 0 ? (
              <div className="widget-empty">
                <Building2 size={24} className="empty-icon" />
                <p>No job applications tracked yet.</p>
                <Link to="/student/companies" className="btn btn-ghost btn-sm" style={{ marginTop: '0.5rem' }}>View Companies</Link>
              </div>
            ) : (
              applications.map((app) => (
                <div key={app._id} className="news-item">
                  <div className="news-company-logo">
                    {app.companyId?.logo ? (
                      <img src={app.companyId.logo} alt={app.companyId.name} />
                    ) : (
                      <span>{app.companyId?.name?.[0] || 'C'}</span>
                    )}
                  </div>
                  <div>
                    <p className="news-title">{app.jobTitle || 'Software Engineer'}</p>
                    <p className="news-time">{app.companyId?.name || 'Company Name'}</p>
                  </div>
                  <span className={`status-pill status-${app.status.toLowerCase().replace(' ', '-')}`}>
                    {app.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
