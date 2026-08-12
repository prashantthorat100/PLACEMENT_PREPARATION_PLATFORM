import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Plus, Trash2, Download, Check, Sparkles, 
  HelpCircle, Eye, Edit3, ArrowRight, History, Award, BookOpen, 
  Briefcase, Video, ExternalLink 
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './ResumeBuilderPage.css';

// Default empty resume model structures
const EMPTY_RESUME = {
  title: 'My Professional Resume',
  templateId: 'modern',
  personalInfo: { name: '', email: '', phone: '', city: '', linkedIn: '', github: '', portfolio: '', summary: '' },
  education: [],
  experience: [],
  projects: [],
  skills: { technical: '', soft: '', tools: '', languages: '' },
  certifications: [],
  achievements: [],
  interests: []
};

// Inspiration Sample Resumes List
const RESUME_INSPIRATIONS = [
  {
    role: 'Software Development SDE',
    desc: 'Optimized for FAANG + product startups. Focuses heavily on DSA, algorithms, and backend scalability.',
    skills: 'Java, Python, C++, Go, Distributed Systems, Redis, AWS, gRPC'
  },
  {
    role: 'Frontend React Developer',
    desc: 'Tailored for UI/UX-focused roles. Emphasizes modern framework features, state management, and performance.',
    skills: 'JavaScript, TypeScript, React, Next.js, Redux, TailwindCSS, Webpack'
  },
  {
    role: 'Backend Node/Java Developer',
    desc: 'Perfect for server-side architects. Details APIs, database tuning, concurrency, and security practices.',
    skills: 'Node.js, Express, Spring Boot, PostgreSQL, MongoDB, Docker, Kubernetes'
  },
  {
    role: 'Full Stack Engineer',
    desc: 'Showcases end-to-end capabilities, system integration, DevOps, and delivery cycles.',
    skills: 'MERN Stack, GraphQL, CI/CD, Jest, AWS, Serverless, PostgreSQL'
  },
  {
    role: 'AI / Machine Learning Engineer',
    desc: 'Optimized for research and modeling roles. Shows data pipelines, mathematical grounding, and models.',
    skills: 'Python, PyTorch, TensorFlow, Scikit-Learn, MLOps, NLP, CV, SQL'
  },
  {
    role: 'Data Science Analyst',
    desc: 'Emphasizes data munging, analysis, business intelligence, dashboards, and storytelling.',
    skills: 'Python, R, SQL, Tableau, Pandas, NumPy, A/B Testing, Statistics'
  }
];

// YouTube guidelines
const VIDEO_GUIDES = [
  {
    title: 'How to Write an ATS-Friendly Resume (Step-by-Step Guide)',
    channel: 'Google Career Prep',
    url: 'https://www.youtube.com/watch?v=BYUy1yMCnTo',
    thumbnail: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500&auto=format&fit=crop&q=60'
  },
  {
    title: 'Harvard Resume Templates & Action Verbs to Use',
    channel: 'Resume Expert Channel',
    url: 'https://www.youtube.com/watch?v=uG2aEg5Yxgk',
    thumbnail: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=60'
  },
  {
    title: 'Resume Review: SDE resume roast & improvements',
    channel: 'Tech Interview Coach',
    url: 'https://www.youtube.com/watch?v=J_j8Kz222Hk',
    thumbnail: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=500&auto=format&fit=crop&q=60'
  }
];

export default function ResumeBuilderPage() {
  const [activeTab, setActiveTab] = useState('editor'); // editor, inspiration, guides
  const [resumes, setResumes] = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);
  const [aiAnalysis, setAIAnalysis] = useState(null);
  const [showAIPanel, setShowAIPanel] = useState(false);

  // ATS score info
  const [scoreInfo, setScoreInfo] = useState({
    atsScore: 0,
    overallScore: 0,
    suggestions: []
  });

  const autoSaveTimerRef = useRef(null);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await api.get('/resume');
      if (res.data.success) {
        setResumes(res.data.resumes);
        if (res.data.resumes.length > 0) {
          loadResume(res.data.resumes[0]);
        } else {
          // Setup a default new resume if none exists
          handleCreateResume();
        }
      }
    } catch (err) {
      toast.error('Failed to load resumes');
    }
  };

  const loadResume = (resumeObj) => {
    // Ensure all subfields are defined to avoid inputs breaking
    const sanitized = {
      ...EMPTY_RESUME,
      ...resumeObj,
      personalInfo: { ...EMPTY_RESUME.personalInfo, ...(resumeObj.personalInfo || {}) },
      skills: typeof resumeObj.skills === 'string' 
        ? { technical: resumeObj.skills, soft: '', tools: '', languages: '' }
        : { ...EMPTY_RESUME.skills, ...(resumeObj.skills || {}) }
    };
    setCurrentResume(sanitized);
    triggerATSAnalysis(resumeObj._id);
  };

  const handleCreateResume = async () => {
    try {
      const res = await api.post('/resume', EMPTY_RESUME);
      if (res.data.success) {
        setResumes(prev => [res.data.resume, ...prev]);
        loadResume(res.data.resume);
        toast.success('New resume draft created');
      }
    } catch (err) {
      toast.error('Failed to create new resume draft');
    }
  };

  const triggerATSAnalysis = async (resumeId) => {
    if (!resumeId) return;
    setIsAnalyzing(true);
    try {
      const res = await api.get(`/resume/${resumeId}/analyze`);
      if (res.data.success) {
        setScoreInfo({
          atsScore: res.data.atsScore,
          overallScore: res.data.overallScore,
          suggestions: res.data.suggestions
        });

        // Update dashboard score locally
        await api.put('/student/profile', { resumeScore: res.data.atsScore });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };


  // Handle input change & auto save trigger
  const handleInputChange = (section, field, value) => {
    setCurrentResume(prev => {
      const updated = { ...prev };
      if (section === 'root') {
        updated[field] = value;
      } else {
        updated[section] = {
          ...updated[section],
          [field]: value
        };
      }
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Trigger auto save with debounce (1.5 seconds)
  const triggerAutoSave = (updatedResume) => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    setIsSaving(true);
    
    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        const res = await api.put(`/resume/${updatedResume._id}`, updatedResume);
        if (res.data.success) {
          setIsSaving(false);
          // Refresh ATS score after saving
          triggerATSAnalysis(updatedResume._id);
        }
      } catch (err) {
        setIsSaving(false);
      }
    }, 1500);
  };

  // Lists additions/deletions helpers
  const handleAddItem = (arrayName, defaultValue) => {
    setCurrentResume(prev => {
      const updated = {
        ...prev,
        [arrayName]: [...(prev[arrayName] || []), defaultValue]
      };
      triggerAutoSave(updated);
      return updated;
    });
  };

  const handleRemoveItem = (arrayName, index) => {
    setCurrentResume(prev => {
      const updated = {
        ...prev,
        [arrayName]: prev[arrayName].filter((_, idx) => idx !== index)
      };
      triggerAutoSave(updated);
      return updated;
    });
  };

  const handleArrayItemChange = (arrayName, index, field, value) => {
    setCurrentResume(prev => {
      const updated = { ...prev };
      const list = [...(updated[arrayName] || [])];
      list[index] = {
        ...list[index],
        [field]: value
      };
      updated[arrayName] = list;
      triggerAutoSave(updated);
      return updated;
    });
  };

  // Browser Print Trigger for PDF Downloading
  const handleDownloadPDF = () => {
    window.print();
  };

  if (!currentResume) {
    return (
      <div className="resume-page-loading">
        <div className="spinner animate-spin" />
        <p>Initializing Resume Builder...</p>
      </div>
    );
  }

  return (
    <div className="resume-builder-page animate-fade-in">
      <div className="resume-page-header">
        <div>
          <h1>📄 AI Resume Studio</h1>
          <p className="subtitle">ATS-friendly structures · Live builder scoring · Template styles</p>
        </div>
        <div className="header-tabs">
          <button className={`tab-btn ${activeTab === 'editor' ? 'active' : ''}`} onClick={() => setActiveTab('editor')}>
            <Edit3 size={16} /> Builder & Preview
          </button>
          <button className={`tab-btn ${activeTab === 'inspiration' ? 'active' : ''}`} onClick={() => setActiveTab('inspiration')}>
            <Award size={16} /> Inspiration Gallery
          </button>
          <button className={`tab-btn ${activeTab === 'guides' ? 'active' : ''}`} onClick={() => setActiveTab('guides')}>
            <Video size={16} /> Video Guides
          </button>
        </div>
      </div>

      {/* ── EDITOR & PREVIEW TAB ──────────────────────────────── */}
      {activeTab === 'editor' && (
        <div className="editor-preview-layout">
          {/* Left Column: Form Editor */}
          <div className="editor-sidebar-container">
            {/* Version / Draft Selector */}
            <div className="card draft-selector-card">
              <label><History size={14} /> Resume Versions</label>
              <div className="draft-selector-row">
                <select 
                  value={currentResume._id} 
                  onChange={(e) => {
                    const found = resumes.find(r => r._id === e.target.value);
                    if (found) loadResume(found);
                  }}
                >
                  {resumes.map((r, idx) => (
                    <option key={r._id} value={r._id}>Draft v{r.version || idx + 1} - {r.title}</option>
                  ))}
                </select>
                <button className="btn btn-ghost btn-sm" onClick={handleCreateResume}>
                  <Plus size={14} /> New
                </button>
              </div>
              <div className="autosave-status">
                {isSaving ? <span className="saving animate-pulse">Auto-saving...</span> : <span className="saved">Saved & Encrypted</span>}
              </div>
            </div>

            {/* Resume Editor Sections */}
            <div className="resume-editor-sections">
              {/* Draft Title */}
              <div className="card editor-section-card">
                <h3>Draft Title</h3>
                <input 
                  type="text" 
                  value={currentResume.title}
                  onChange={e => handleInputChange('root', 'title', e.target.value)}
                  placeholder="e.g. Fullstack Dev Resume"
                />
              </div>

              {/* Personal Info */}
              <div className="card editor-section-card">
                <h3>Contact Information</h3>
                <div className="inputs-grid">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      value={currentResume.personalInfo.name}
                      onChange={e => handleInputChange('personalInfo', 'name', e.target.value)}
                      placeholder="John Doe"
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input 
                      type="email" 
                      value={currentResume.personalInfo.email}
                      onChange={e => handleInputChange('personalInfo', 'email', e.target.value)}
                      placeholder="johndoe@email.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input 
                      type="tel" 
                      value={currentResume.personalInfo.phone}
                      onChange={e => handleInputChange('personalInfo', 'phone', e.target.value)}
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <div className="form-group">
                    <label>City & Location</label>
                    <input 
                      type="text" 
                      value={currentResume.personalInfo.city}
                      onChange={e => handleInputChange('personalInfo', 'city', e.target.value)}
                      placeholder="Pune, Maharashtra"
                    />
                  </div>
                  <div className="form-group">
                    <label>LinkedIn Link</label>
                    <input 
                      type="url" 
                      value={currentResume.personalInfo.linkedIn}
                      onChange={e => handleInputChange('personalInfo', 'linkedIn', e.target.value)}
                      placeholder="https://linkedin.com/in/..."
                    />
                  </div>
                  <div className="form-group">
                    <label>GitHub Link</label>
                    <input 
                      type="url" 
                      value={currentResume.personalInfo.github}
                      onChange={e => handleInputChange('personalInfo', 'github', e.target.value)}
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="card editor-section-card">
                <h3>Professional Summary</h3>
                <div className="form-group">
                  <textarea 
                    value={currentResume.personalInfo.summary}
                    onChange={e => handleInputChange('personalInfo', 'summary', e.target.value)}
                    placeholder="Brief intro highlighting your skills, CGPA achievements, SDE readiness..."
                    rows={4}
                  />
                </div>
              </div>

              {/* Technical Skills */}
              <div className="card editor-section-card">
                <h3>Skills Profile</h3>
                <div className="inputs-grid">
                  <div className="form-group">
                    <label>Technical Skills (comma-separated)</label>
                    <input 
                      type="text" 
                      value={currentResume.skills.technical}
                      onChange={e => handleInputChange('skills', 'technical', e.target.value)}
                      placeholder="React, Java, Spring, Node.js"
                    />
                  </div>
                  <div className="form-group">
                    <label>Tools & Frameworks (comma-separated)</label>
                    <input 
                      type="text" 
                      value={currentResume.skills.tools}
                      onChange={e => handleInputChange('skills', 'tools', e.target.value)}
                      placeholder="Git, Docker, VS Code"
                    />
                  </div>
                </div>
              </div>

              {/* Experience */}
              <div className="card editor-section-card">
                <div className="card-heading-row">
                  <h3>Work Experience</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleAddItem('experience', { company: '', role: '', startDate: '', endDate: '', description: '' })}>
                    <Plus size={12} /> Add Role
                  </button>
                </div>
                
                <div className="dynamic-items-list">
                  {currentResume.experience.map((exp, idx) => (
                    <div key={idx} className="dynamic-item-wrapper">
                      <div className="item-header-row">
                        <span>Role #{idx + 1}</span>
                        <button type="button" className="btn-icon-del" onClick={() => handleRemoveItem('experience', idx)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="inputs-grid">
                        <div className="form-group">
                          <label>Company Name</label>
                          <input 
                            type="text" 
                            value={exp.company}
                            onChange={e => handleArrayItemChange('experience', idx, 'company', e.target.value)}
                            placeholder="Infosys, TCS"
                          />
                        </div>
                        <div className="form-group">
                          <label>Job Designation</label>
                          <input 
                            type="text" 
                            value={exp.role}
                            onChange={e => handleArrayItemChange('experience', idx, 'role', e.target.value)}
                            placeholder="SDE Intern"
                          />
                        </div>
                        <div className="form-group">
                          <label>Start Date</label>
                          <input 
                            type="text" 
                            value={exp.startDate}
                            onChange={e => handleArrayItemChange('experience', idx, 'startDate', e.target.value)}
                            placeholder="Jun 2024"
                          />
                        </div>
                        <div className="form-group">
                          <label>End Date</label>
                          <input 
                            type="text" 
                            value={exp.endDate}
                            onChange={e => handleArrayItemChange('experience', idx, 'endDate', e.target.value)}
                            placeholder="Aug 2024"
                          />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginTop: '0.5rem' }}>
                        <label>Responsibilities & Details</label>
                        <textarea 
                          value={exp.description}
                          onChange={e => handleArrayItemChange('experience', idx, 'description', e.target.value)}
                          placeholder="Bullet points explaining achievements, languages used..."
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Projects */}
              <div className="card editor-section-card">
                <div className="card-heading-row">
                  <h3>Projects Profile</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => handleAddItem('projects', { name: '', description: '', techStack: '', githubUrl: '' })}>
                    <Plus size={12} /> Add Project
                  </button>
                </div>

                <div className="dynamic-items-list">
                  {currentResume.projects.map((proj, idx) => (
                    <div key={idx} className="dynamic-item-wrapper">
                      <div className="item-header-row">
                        <span>Project #{idx + 1}</span>
                        <button type="button" className="btn-icon-del" onClick={() => handleRemoveItem('projects', idx)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <div className="inputs-grid">
                        <div className="form-group">
                          <label>Project Name</label>
                          <input 
                            type="text" 
                            value={proj.name}
                            onChange={e => handleArrayItemChange('projects', idx, 'name', e.target.value)}
                            placeholder="E-Commerce API"
                          />
                        </div>
                        <div className="form-group">
                          <label>GitHub Repository URL</label>
                          <input 
                            type="url" 
                            value={proj.githubUrl}
                            onChange={e => handleArrayItemChange('projects', idx, 'githubUrl', e.target.value)}
                            placeholder="https://github.com/..."
                          />
                        </div>
                      </div>
                      <div className="form-group" style={{ marginTop: '0.5rem' }}>
                        <label>Project Description</label>
                        <textarea 
                          value={proj.description}
                          onChange={e => handleArrayItemChange('projects', idx, 'description', e.target.value)}
                          placeholder="Summarize functionality, API endpoints, scalability details..."
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live View & ATS Score Meter */}
          <div className="preview-column-container">
            {/* ATS Score Meter Widget */}
            <div className="card ats-score-card">
              <div className="ats-score-meter-header">
                <h3>ATS Checker</h3>
                {isAnalyzing ? (
                  <span className="badge badge-warning animate-pulse">Running Scan...</span>
                ) : (
                  <span className="badge badge-success">Scan complete</span>
                )}
              </div>
              
              <div className="score-meter-row">
                <div className="score-badge-circle">
                  <span className="score-number">{scoreInfo.atsScore}</span>
                  <span className="score-max">/100</span>
                </div>
                <div className="score-meta">
                  <h4>Overall Match Index</h4>
                  <p>Calculated based on resume templates completeness, sections, summary presence, and project counters.</p>
                </div>
              </div>

              {/* Suggestions checklist */}
              <div className="suggestions-list">
                {scoreInfo.suggestions.length === 0 ? (
                  <div className="all-clear">
                    <Check size={16} /> All key structural sections complete!
                  </div>
                ) : (
                  scoreInfo.suggestions.map((sug, idx) => (
                    <div key={idx} className="suggestion-item">
                      <span className="bullet">⚡</span>
                      <span>{sug}</span>
                    </div>
                  ))
                )}
              </div>

              {/* AI Deep Analysis button */}
              <button
                className="btn btn-ghost ai-deep-btn"
                style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem', fontSize: '0.82rem' }}
                onClick={async () => {
                  if (!currentResume) return;
                  setIsAIAnalyzing(true);
                  setShowAIPanel(true);
                  try {
                    // Compile resume text for analysis
                    const resumeText = [
                      `Name: ${currentResume.personalInfo.name}`,
                      `Summary: ${currentResume.personalInfo.summary}`,
                      `Skills: ${currentResume.skills.technical} | Tools: ${currentResume.skills.tools}`,
                      ...currentResume.experience.map(e => `Experience: ${e.role} at ${e.company} — ${e.description}`),
                      ...currentResume.projects.map(p => `Project: ${p.name} — ${p.description}`),
                    ].join('\n');
                    const res = await api.post('/ai/analyze-resume', {
                      resumeContent: resumeText,
                      targetRole: currentResume.personalInfo.summary?.split(' ')?.[0]
                    });
                    if (res.data.success) {
                      setAIAnalysis(res.data.analysis);
                      toast.success('AI analysis complete!');
                    }
                  } catch (err) {
                    toast.error('AI analysis failed: ' + (err.response?.data?.message || err.message));
                  } finally {
                    setIsAIAnalyzing(false);
                  }
                }}
                disabled={isAIAnalyzing}
              >
                <Sparkles size={14} /> {isAIAnalyzing ? 'Analyzing with AI...' : '✨ Deep AI Analysis (Gemini)'}
              </button>

              {/* AI Analysis Results Panel */}
              {showAIPanel && (
                <div className="ai-analysis-panel">
                  {isAIAnalyzing ? (
                    <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text3)' }}>
                      <div className="spinner animate-spin" style={{ margin: '0 auto 0.5rem' }} />
                      <p style={{ fontSize: '0.78rem' }}>Gemini is analyzing your resume...</p>
                    </div>
                  ) : aiAnalysis ? (
                    <>
                      <div className="ai-score-row">
                        <div className="ai-score-item">
                          <span style={{ color: aiAnalysis.atsScore >= 70 ? 'var(--success)' : 'var(--warning)' }}>{aiAnalysis.atsScore}</span>
                          <label>ATS Score</label>
                        </div>
                        <div className="ai-score-item">
                          <span style={{ color: aiAnalysis.overallScore >= 70 ? 'var(--success)' : 'var(--warning)' }}>{aiAnalysis.overallScore}</span>
                          <label>Overall</label>
                        </div>
                      </div>
                      {aiAnalysis.keywordsMissing?.length > 0 && (
                        <div className="ai-section">
                          <p className="ai-section-label">🔑 Missing Keywords</p>
                          <div className="keyword-chips">
                            {aiAnalysis.keywordsMissing.slice(0, 8).map((k, i) => (
                              <span key={i} className="keyword-chip missing">{k}</span>
                            ))}
                          </div>
                        </div>
                      )}
                      {aiAnalysis.suggestions?.length > 0 && (
                        <div className="ai-section">
                          <p className="ai-section-label">💡 AI Suggestions</p>
                          {aiAnalysis.suggestions.slice(0, 4).map((s, i) => (
                            <div key={i} className={`ai-suggestion ${s.type}`}>
                              {s.type === 'critical' ? '🔴' : s.type === 'warning' ? '🟡' : 'ℹ️'} {s.message}
                            </div>
                          ))}
                        </div>
                      )}
                      {aiAnalysis.strengthPoints?.length > 0 && (
                        <div className="ai-section">
                          <p className="ai-section-label">✅ Strengths</p>
                          {aiAnalysis.strengthPoints.slice(0, 3).map((s, i) => (
                            <div key={i} className="ai-strength">{s}</div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : null}
                </div>
              )}

              <button className="btn btn-primary download-btn" onClick={handleDownloadPDF} style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}>
                <Download size={16} /> Print / Export ATS PDF
              </button>
            </div>

            {/* A4 Sheet Print Preview Container */}
            <div className="a4-resume-sheet" id="print-resume-target">
              <div className="print-header">
                <h2>{currentResume.personalInfo.name || 'John Doe'}</h2>
                <div className="print-contact-row">
                  {currentResume.personalInfo.phone && <span>{currentResume.personalInfo.phone}</span>}
                  {currentResume.personalInfo.email && <span>{currentResume.personalInfo.email}</span>}
                  {currentResume.personalInfo.city && <span>{currentResume.personalInfo.city}</span>}
                </div>
                <div className="print-socials-row">
                  {currentResume.personalInfo.linkedIn && <span>LinkedIn: {currentResume.personalInfo.linkedIn}</span>}
                  {currentResume.personalInfo.github && <span>GitHub: {currentResume.personalInfo.github}</span>}
                </div>
              </div>

              {currentResume.personalInfo.summary && (
                <div className="print-section">
                  <h4 className="print-section-title">Summary</h4>
                  <p className="print-body-text">{currentResume.personalInfo.summary}</p>
                </div>
              )}

              {/* Skills */}
              {(currentResume.skills.technical || currentResume.skills.tools) && (
                <div className="print-section">
                  <h4 className="print-section-title">Technical Skills</h4>
                  {currentResume.skills.technical && (
                    <p className="print-body-text">
                      <strong>Skills:</strong> {currentResume.skills.technical}
                    </p>
                  )}
                  {currentResume.skills.tools && (
                    <p className="print-body-text" style={{ marginTop: '0.15rem' }}>
                      <strong>Tools & Frameworks:</strong> {currentResume.skills.tools}
                    </p>
                  )}
                </div>
              )}

              {/* Experience */}
              {currentResume.experience?.length > 0 && (
                <div className="print-section">
                  <h4 className="print-section-title">Experience</h4>
                  {currentResume.experience.map((exp, idx) => (
                    <div key={idx} className="print-item">
                      <div className="print-item-header">
                        <strong>{exp.role}</strong> at <span>{exp.company}</span>
                        <span className="print-item-date">{exp.startDate} - {exp.endDate}</span>
                      </div>
                      <p className="print-body-text-item">{exp.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Projects */}
              {currentResume.projects?.length > 0 && (
                <div className="print-section">
                  <h4 className="print-section-title">Projects</h4>
                  {currentResume.projects.map((proj, idx) => (
                    <div key={idx} className="print-item">
                      <div className="print-item-header">
                        <strong>{proj.name}</strong>
                        {proj.githubUrl && <span className="print-item-link">{proj.githubUrl}</span>}
                      </div>
                      <p className="print-body-text-item">{proj.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── INSPIRATION GALLERY TAB ──────────────────────────── */}
      {activeTab === 'inspiration' && (
        <div className="inspiration-gallery animate-fade-in">
          <div className="card gallery-intro-card">
            <h2>ATS Formatting Guidelines</h2>
            <p>
              ATS scanners read profiles top to bottom, extracting texts. Use single-column layouts, standard headings (Education, Experience, Skills), clear bullet points, and exclude complex graphs, canvas charts, or column matrices that scan blocks incorrectly.
            </p>
          </div>

          <div className="inspirations-grid">
            {RESUME_INSPIRATIONS.map((ins, idx) => (
              <div key={idx} className="card ins-card">
                <div className="ins-header">
                  <FileText size={20} className="ins-icon" />
                  <h4>{ins.role}</h4>
                </div>
                <p className="ins-desc">{ins.desc}</p>
                <div className="ins-skills-block">
                  <h5>Suggested Keywords to include:</h5>
                  <p>{ins.skills}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── VIDEO GUIDES TAB ─────────────────────────────────── */}
      {activeTab === 'guides' && (
        <div className="guides-container animate-fade-in">
          <div className="guides-grid">
            {VIDEO_GUIDES.map((vid, idx) => (
              <a 
                key={idx} 
                href={vid.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="card guide-video-card"
              >
                <div className="video-thumbnail-wrapper">
                  <img src={vid.thumbnail} alt={vid.title} className="video-thumb" />
                  <div className="play-badge">▶</div>
                </div>
                <div className="video-card-body">
                  <h4>{vid.title} <ExternalLink size={12} className="link-arrow" /></h4>
                  <p className="video-channel">{vid.channel}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
