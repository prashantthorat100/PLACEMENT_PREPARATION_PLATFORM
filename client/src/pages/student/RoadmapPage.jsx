import React, { useState, useEffect } from 'react';
import { 
  Map, Award, BookOpen, Target, Sparkles, CheckSquare, Square, 
  Lock, CheckCircle2, ChevronRight, HelpCircle, ShieldAlert, ArrowRight, Code 
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './RoadmapPage.css';

const SUPPORTED_ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer', 
  'Full Stack Developer', 'Java Developer', 'Python Developer', 
  'AI Engineer', 'Machine Learning Engineer', 'Data Scientist', 
  'Data Analyst', 'Cloud Engineer', 'DevOps Engineer', 
  'Cybersecurity Engineer', 'Android Developer'
];

const TARGET_COMPANIES = [
  'Google', 'Amazon', 'Microsoft', 'Adobe', 'Atlassian', 'Salesforce', 
  'Oracle', 'NVIDIA', 'Flipkart', 'Walmart', 'TCS', 'Infosys', 
  'Accenture', 'Capgemini', 'Cognizant', 'General SDE Preparation'
];

export default function RoadmapPage() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  // Setup Wizard selections
  const [role, setRole] = useState('Software Engineer');
  const [company, setCompany] = useState('General SDE Preparation');
  const [isGenerating, setIsGenerating] = useState(false);

  // Active Phase detailed drawer state
  const [activePhaseIndex, setActivePhaseIndex] = useState(0);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      const res = await api.get('/roadmap');
      if (res.data.success && res.data.roadmap) {
        setRoadmap(res.data.roadmap);
        // Default drawer to first unlocked phase
        const unlockedIdx = res.data.roadmap.phases.findIndex(p => p.status !== 'locked');
        setActivePhaseIndex(unlockedIdx !== -1 ? unlockedIdx : 0);
      }
    } catch (err) {
      toast.error('Failed to load your roadmap');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateRoadmap = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const res = await api.post('/roadmap/generate', {
        targetRole: role,
        targetCompany: company
      });
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
        setActivePhaseIndex(0);
        toast.success('Your personalized roadmap is ready!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleToggleTask = async (phaseId, problemId) => {
    try {
      const res = await api.put('/roadmap/toggle-task', { phaseId, problemId });
      if (res.data.success) {
        setRoadmap(res.data.roadmap);
        
        // Log learning activity on first completion
        const phase = roadmap.phases.find(p => p._id === phaseId);
        const task = phase.problems.find(p => p._id === problemId);
        if (!task.completed) {
          await api.post('/student/activity', {
            activityType: 'problem_solved',
            count: 1,
            details: `Solved roadmap task: ${task.name}`
          });
        }
      }
    } catch (err) {
      toast.error('Failed to update task progress');
    }
  };

  if (loading) {
    return (
      <div className="roadmap-loading">
        <div className="spinner animate-spin" />
        <p>Loading personalized milestones...</p>
      </div>
    );
  }

  // Render Setup Wizard if no roadmap generated yet
  if (!roadmap) {
    return (
      <div className="roadmap-wizard-container card animate-fade-in">
        <div className="wizard-header">
          <div className="wizard-badge">
            <Sparkles size={14} /> AI Engine
          </div>
          <h2>Generate Your Personalized Prep Roadmap!</h2>
          <p>Tell us your target career direction and target company. We will create a customized phase-by-phase learning path containing lectures, milestones, and interview question banks.</p>
        </div>

        <form onSubmit={handleGenerateRoadmap} className="wizard-form">
          <div className="form-group">
            <label>Target Career Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              {SUPPORTED_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Target Company</label>
            <select value={company} onChange={e => setCompany(e.target.value)}>
              {TARGET_COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary wizard-submit-btn"
            disabled={isGenerating}
          >
            {isGenerating ? 'Analyzing Requirements...' : 'Compile My Roadmap'} <ArrowRight size={16} />
          </button>
        </form>
      </div>
    );
  }

  // Active Phase for detailing drawer
  const activePhase = roadmap.phases[activePhaseIndex];

  return (
    <div className="roadmap-page animate-fade-in">
      <div className="roadmap-header-row">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Map size={26} style={{ color: 'var(--primary-light)' }} /> 
            {roadmap.targetCompany} Preparation path
          </h1>
          <p className="subtitle">
            Role Focus: <strong>{roadmap.targetRole}</strong> · Completion Progress: <strong>{roadmap.progress}%</strong>
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => setRoadmap(null)}>
          Reset / Change Target
        </button>
      </div>

      {/* Main Roadmap progress fill bar */}
      <div className="card roadmap-progress-summary">
        <div className="progress-labels">
          <span>SDE Readiness Status</span>
          <span>{roadmap.progress}% Ready</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${roadmap.progress}%` }} />
        </div>
      </div>

      <div className="roadmap-layout">
        {/* Left Side: Vertical Connected Phase Nodes */}
        <div className="roadmap-flow-timeline">
          {roadmap.phases.map((phase, idx) => {
            const isCompleted = phase.completed;
            const isLocked = phase.status === 'locked';
            const isActive = activePhaseIndex === idx;

            return (
              <div 
                key={phase._id} 
                className={`roadmap-node-card card ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''} ${isCompleted ? 'completed' : ''}`}
                onClick={() => !isLocked && setActivePhaseIndex(idx)}
              >
                <div className="node-icon-wrapper">
                  {isCompleted ? (
                    <CheckCircle2 size={20} className="node-icon completed-icon" />
                  ) : isLocked ? (
                    <Lock size={18} className="node-icon locked-icon" />
                  ) : (
                    <span className="node-number">{idx + 1}</span>
                  )}
                </div>

                <div className="node-details">
                  <h4>{phase.title}</h4>
                  <div className="node-meta-row">
                    <span className="badge badge-primary">{phase.estimatedWeeks} wks</span>
                    <span className={`badge difficulty-${phase.difficulty.toLowerCase()}`}>{phase.difficulty}</span>
                    {isLocked && <span className="locked-lbl">Prerequisites pending</span>}
                  </div>
                </div>

                {!isLocked && (
                  <ChevronRight size={18} className="node-chevron" />
                )}
              </div>
            );
          })}
        </div>

        {/* Right Side: Topic Detail Drawer / Checklist */}
        {activePhase && (
          <div className="roadmap-detail-drawer card animate-fade-in">
            <div className="drawer-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Award size={16} style={{ color: 'var(--primary-light)' }} />
                <span>Phase #{activePhaseIndex + 1} Detailing</span>
              </div>
              <h3>{activePhase.title}</h3>
              <p>Difficulty: <strong>{activePhase.difficulty}</strong> · Estimated completion: <strong>{activePhase.estimatedWeeks} Weeks</strong></p>
            </div>

            {/* Curated Lectures */}
            <div className="drawer-section">
              <h4>📖 Recommended Learning Lectures</h4>
              <div className="resources-list-col">
                {activePhase.resources.map((res, idx) => (
                  <a 
                    key={idx} 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="resource-item-link"
                  >
                    <span>{res.type === 'video' ? '📺' : '📄'}</span>
                    <span>{res.name}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Practice Coding Challenges Checklist */}
            <div className="drawer-section">
              <h4>💻 Practical Coding Practice Checklist</h4>
              <div className="problems-checklist">
                {activePhase.problems.map((prob) => (
                  <div 
                    key={prob._id} 
                    className={`problem-checklist-item ${prob.completed ? 'checked' : ''}`}
                    onClick={() => handleToggleTask(activePhase._id, prob._id)}
                  >
                    <div className="checkbox-wrapper">
                      {prob.completed ? (
                        <CheckSquare className="check-icon checked" size={18} />
                      ) : (
                        <Square className="check-icon" size={18} />
                      )}
                    </div>
                    <span className="problem-label">{prob.name}</span>
                    <span className={`badge badge-ghost difficulty-pill diff-${prob.difficulty.toLowerCase()}`}>
                      {prob.difficulty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
