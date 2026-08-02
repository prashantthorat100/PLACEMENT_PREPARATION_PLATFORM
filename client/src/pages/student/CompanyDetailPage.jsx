import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Building2, MapPin, DollarSign, Award, Code2,
  FileText, Users, MessageSquare, BookOpen, ExternalLink,
  CheckCircle2, Clock, Zap, ChevronRight, Plus, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './CompanyDetailPage.css';

// Curated static data for common companies
const COMPANY_DATA = {
  google: {
    name: 'Google', type: 'Product', ctc: '₹25-45 LPA', difficulty: 'Very Hard',
    badge: '🏆 FAANG', locations: ['Bangalore', 'Hyderabad'],
    eligibility: { cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT', 'ECE', 'AI/ML'] },
    description: 'Google LLC is an American multinational technology company focusing on online advertising, search engine technology, cloud computing, computer software, quantum computing, and AI.',
    roles: ['Software Engineer (SDE)', 'SDE-2', 'ML Engineer', 'Site Reliability Engineer'],
    hiringProcess: [
      { step: 1, title: 'Online Assessment (OA)', description: '2 coding problems in 90 minutes. LeetCode medium-hard. Focus on DSA, arrays, graphs, DP.' },
      { step: 2, title: 'Phone Screen', description: '1 coding interview with Google engineer. 45 minutes. 1 data structure problem.' },
      { step: 3, title: 'Onsite Interviews (4-5 rounds)', description: '4-5 rounds of 45 min each: 3 coding + 1 system design + 1 behavioral (Googleyness).' },
      { step: 4, title: 'Hiring Committee Review', description: 'Committee reviews your scorecard and decides on the offer.' },
      { step: 5, title: 'Offer', description: 'Compensation negotiation and offer letter.' },
    ],
    dsaTopics: ['Arrays & Strings', 'Hash Maps', 'Trees & Graphs', 'Dynamic Programming', 'BFS/DFS', 'Binary Search', 'Recursion', 'Sorting'],
    aptitudePattern: 'Google OA typically has 2 coding problems on their own Snap portal. Problems are LeetCode Medium-Hard difficulty. Time limit: 90 minutes.',
    hrQuestions: ['Tell me about yourself', 'Why Google?', 'Tell me about a challenging project', 'How do you handle disagreements?', 'What are your long-term goals?'],
    resources: [
      { title: 'Google Interview Prep Guide', url: 'https://careers.google.com/how-we-hire/', type: 'documentation' },
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'github' },
    ]
  },
  amazon: {
    name: 'Amazon', type: 'Product', ctc: '₹20-38 LPA', difficulty: 'Hard',
    badge: '🏆 FAANG', locations: ['Bangalore', 'Hyderabad', 'Chennai'],
    eligibility: { cgpa: 7.0, backlogs: 0, branches: ['CSE', 'IT', 'ECE', 'ME'] },
    description: 'Amazon is a global technology and e-commerce company with AWS, Prime Video, and marketplace services.',
    roles: ['SDE-1', 'SDE-2', 'Data Engineer', 'ML Engineer'],
    hiringProcess: [
      { step: 1, title: 'Online Assessment (OA)', description: '2 coding questions + work simulation game + work style survey. 105 minutes total.' },
      { step: 2, title: 'Phone/Chime Interview', description: '1 coding round + behavioral (LP questions). 60 minutes.' },
      { step: 3, title: 'Virtual Onsite (Loop)', description: '4 rounds: 2 coding + 1 system design + 1 LP/behavioral. Each 60 mins.' },
    ],
    dsaTopics: ['Arrays', 'Linked Lists', 'Trees', 'Graphs', 'DP', 'Recursion', 'Heaps', 'String Manipulation'],
    aptitudePattern: 'Amazon OA uses HackerRank. 2 coding problems (Easy+Medium), a debugging section, and LP work style assessment.',
    hrQuestions: ['Tell me about a time you failed', 'How do you prioritize tasks?', 'Give an example of customer obsession', 'Describe a conflict with a teammate'],
    resources: [
      { title: 'Amazon Leadership Principles', url: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles', type: 'documentation' },
      { title: 'LeetCode Amazon Tag', url: 'https://leetcode.com/company/amazon/', type: 'leetcode' },
    ]
  },
  microsoft: {
    name: 'Microsoft', type: 'Product', ctc: '₹20-40 LPA', difficulty: 'Hard',
    badge: '🏆 FAANG', locations: ['Bangalore', 'Hyderabad'],
    eligibility: { cgpa: 7.5, backlogs: 0, branches: ['CSE', 'IT', 'ECE'] },
    description: 'Microsoft Corporation is an American multinational technology corporation producing computer software, consumer electronics, personal computers, and related services.',
    roles: ['SDE', 'SDE-2', 'PM', 'Data Scientist'],
    hiringProcess: [
      { step: 1, title: 'Online Assessment', description: 'HackerRank OA: 2-3 coding problems. LeetCode Easy-Medium. 90 minutes.' },
      { step: 2, title: 'Technical Interview (3-4 Rounds)', description: 'Coding + system design + CS fundamentals. 45-60 mins each.' },
      { step: 3, title: 'As Appropriate (AA) Round', description: 'Senior manager round. Behavioral + culture fit.' },
    ],
    dsaTopics: ['Arrays', 'Trees', 'Graph Traversal', 'Dynamic Programming', 'OOP Design', 'SQL', 'OS Concepts'],
    aptitudePattern: 'Microsoft OA on HackerRank. 3 problems including algorithmic and conceptual questions. Some roles include debugging section.',
    hrQuestions: ['Where do you see yourself in 5 years?', 'Tell me about your most impactful project', 'How do you learn new technologies?', 'Describe your leadership style'],
    resources: [
      { title: 'Microsoft Careers', url: 'https://careers.microsoft.com/', type: 'documentation' },
      { title: 'LeetCode Microsoft Tag', url: 'https://leetcode.com/company/microsoft/', type: 'leetcode' },
    ]
  },
  tcs: {
    name: 'TCS', type: 'Service', ctc: '₹3.5-7 LPA', difficulty: 'Easy',
    badge: '🟢 Mass Recruiter', locations: ['PAN India'],
    eligibility: { cgpa: 6.0, backlogs: 0, branches: ['All branches'] },
    description: 'Tata Consultancy Services is an Indian multinational IT services and consulting company.',
    roles: ['System Engineer', 'IT Analyst', 'Business Analyst'],
    hiringProcess: [
      { step: 1, title: 'TCS NQT (National Qualifier Test)', description: 'Aptitude: Verbal, Numerical, Reasoning + Coding section (C/C++/Java/Python).' },
      { step: 2, title: 'Technical Interview', description: 'CS fundamentals, project discussion, basic coding. 30-45 minutes.' },
      { step: 3, title: 'HR Interview', description: 'Behavioral round. Questions about TCS, relocation, future plans.' },
    ],
    dsaTopics: ['Basic Data Structures', 'Sorting', 'Searching', 'OOP Concepts', 'SQL Queries', 'OS Basics'],
    aptitudePattern: 'TCS NQT: Quantitative aptitude + Verbal + Reasoning + Coding (2 problems). Available in TCS iON platform. Time: 180 minutes.',
    hrQuestions: ['Why TCS?', 'Are you open to relocation?', 'Explain your project', 'What is your 5-year plan?'],
    resources: [
      { title: 'TCS NQT Prep Guide', url: 'https://www.tcs.com/careers', type: 'documentation' },
      { title: 'IndiaBix Aptitude', url: 'https://www.indiabix.com/', type: 'practice' },
    ]
  },
  infosys: {
    name: 'Infosys', type: 'Service', ctc: '₹3.6-6.5 LPA', difficulty: 'Easy',
    badge: '🟢 Mass Recruiter', locations: ['PAN India'],
    eligibility: { cgpa: 6.0, backlogs: 0, branches: ['All branches'] },
    description: 'Infosys Limited is an Indian multinational information technology company.',
    roles: ['Systems Engineer', 'Technology Analyst', 'Specialist Programmer'],
    hiringProcess: [
      { step: 1, title: 'Online Test (Hackerearth/AMCAT)', description: '3 sections: Logical, Verbal, Pseudocode + optional coding section.' },
      { step: 2, title: 'Technical Interview', description: 'Basic OOP, DBMS, project explanation. Resume-based questions.' },
      { step: 3, title: 'HR Interview', description: 'Culture fit, relocation, salary discussion.' },
    ],
    dsaTopics: ['Arrays', 'Linked List', 'OOPS', 'DBMS & SQL', 'CN Basics', 'OS Concepts'],
    aptitudePattern: 'Infosys OT: Logical Ability (10Q), Verbal (15Q), Reasoning Puzzles (10Q) + Pseudocode (5Q). No negative marking.',
    hrQuestions: ['Why Infosys?', 'Tell me about yourself', 'Are you a team player?', 'Where do you want to see yourself in 3 years?'],
    resources: [
      { title: 'Infosys InfyTQ Platform', url: 'https://www.infytq.com/', type: 'practice' },
      { title: 'GeeksforGeeks Infosys Prep', url: 'https://geeksforgeeks.org/infosys-interview-experience/', type: 'article' },
    ]
  },
};

const ICON_MAP = { documentation: '📄', github: '💻', leetcode: '🎯', practice: '✏️', article: '📖', video: '📺' };

export default function CompanyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('process');
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => { fetchCompany(); }, [id]);

  const fetchCompany = async () => {
    try {
      const res = await api.get(`/companies/${id}`);
      if (res.data.success) {
        setCompany(res.data.company);
      } else {
        setCompany(COMPANY_DATA[id] || null);
      }
    } catch {
      setCompany(COMPANY_DATA[id] || null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTracker = async () => {
    setIsApplying(true);
    try {
      const res = await api.post('/student/applications', {
        companyName: company.name,
        jobTitle: (company.roles || ['Software Engineer'])[0],
        status: 'Interested',
        notes: `Added from company directory. CTC: ${company.ctc}`
      });
      if (res.data.success) {
        toast.success(`${company.name} added to your Application Tracker!`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to tracker');
    } finally {
      setIsApplying(false);
    }
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', flexDirection: 'column', gap: '1rem' }}>
      <div className="spinner animate-spin" />
      <p style={{ color: 'var(--text3)' }}>Loading company details...</p>
    </div>
  );

  if (!company) return (
    <div className="co-detail-notfound card">
      <Building2 size={48} />
      <h3>Company not found</h3>
      <Link to="/student/companies" className="btn btn-primary">← Back to Companies</Link>
    </div>
  );

  const tabs = [
    { key: 'process', label: 'Hiring Process', icon: <CheckCircle2 size={15} /> },
    { key: 'dsa', label: 'DSA Topics', icon: <Code2 size={15} /> },
    { key: 'oa', label: 'OA Pattern', icon: <FileText size={15} /> },
    { key: 'hr', label: 'HR Questions', icon: <Users size={15} /> },
    { key: 'resources', label: 'Resources', icon: <BookOpen size={15} /> },
  ];

  return (
    <div className="co-detail-page animate-fade-in">
      {/* Back Button */}
      <button className="co-back-btn" onClick={() => navigate('/student/companies')}>
        <ArrowLeft size={16} /> Back to Companies
      </button>

      {/* Company Hero */}
      <div className="co-hero card">
        <div className="co-hero-left">
          <div className="co-hero-logo">
            {company.logo ? <img src={company.logo} alt={company.name} /> : <span>{company.name?.[0]}</span>}
          </div>
          <div className="co-hero-info">
            <div className="co-hero-name-row">
              <h1>{company.name}</h1>
              {company.badge && <span className="co-hero-badge">{company.badge}</span>}
            </div>
            <p className="co-hero-desc">{company.description || 'A leading technology company offering exciting career opportunities.'}</p>
            <div className="co-hero-chips">
              {company.ctc && <span className="co-chip"><DollarSign size={12} /> {company.ctc}</span>}
              {company.type && <span className="co-chip"><Zap size={12} /> {company.type}</span>}
              {(company.locations || []).map(l => <span key={l} className="co-chip"><MapPin size={12} /> {l}</span>)}
            </div>
          </div>
        </div>
        <div className="co-hero-actions">
          <button className="btn btn-primary" onClick={handleAddToTracker} disabled={isApplying}>
            <Plus size={15} /> {isApplying ? 'Adding...' : 'Track Application'}
          </button>
          {company.website && (
            <a href={company.website} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <ExternalLink size={14} /> Website
            </a>
          )}
        </div>
      </div>

      {/* Eligibility Summary */}
      <div className="co-eligibility card">
        <h3>📋 Eligibility Criteria</h3>
        <div className="eligibility-grid">
          <div className="elig-item"><Award size={16} /><span>Min CGPA: <strong>{company.eligibility?.cgpa || '6.5'}</strong></span></div>
          <div className="elig-item"><CheckCircle2 size={16} /><span>Backlogs: <strong>{company.eligibility?.backlogs ?? 0} allowed</strong></span></div>
          <div className="elig-item"><Users size={16} /><span>Branches: <strong>{(company.eligibility?.branches || ['All']).join(', ')}</strong></span></div>
          <div className="elig-item"><Zap size={16} /><span>Difficulty: <strong>{company.difficulty || 'Medium'}</strong></span></div>
        </div>
        <div className="co-roles">
          <span className="co-roles-label">Roles Offered:</span>
          {(company.roles || ['Software Engineer']).map(r => <span key={r} className="role-pill">{r}</span>)}
        </div>
      </div>

      {/* Tabs */}
      <div className="co-tabs">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`co-tab-btn ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="co-tab-content card">
        {/* Hiring Process */}
        {activeTab === 'process' && (
          <div className="co-process">
            <h3>Interview Process at {company.name}</h3>
            {(company.hiringProcess || []).length === 0 ? (
              <p className="co-empty-tab">Hiring process details not available yet.</p>
            ) : (
              <div className="process-steps">
                {company.hiringProcess.map((step, i) => (
                  <div key={i} className="process-step">
                    <div className="step-num">{step.step || i + 1}</div>
                    <div className="step-content">
                      <h4>{step.title}</h4>
                      <p>{step.description}</p>
                    </div>
                    {i < company.hiringProcess.length - 1 && <div className="step-connector" />}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* DSA Topics */}
        {activeTab === 'dsa' && (
          <div>
            <h3>DSA Topics Asked at {company.name}</h3>
            <div className="dsa-topics-grid">
              {(company.dsaTopics || ['Arrays', 'Graphs', 'DP', 'Trees']).map((t, i) => (
                <div key={i} className="dsa-topic-chip">
                  <Code2 size={14} /> {t}
                </div>
              ))}
            </div>
            <div className="dsa-note">
              <Sparkles size={14} style={{ color: 'var(--primary-light)' }} />
              <span>Use AI Assistant to get company-specific DSA practice problems and solutions</span>
            </div>
          </div>
        )}

        {/* OA Pattern */}
        {activeTab === 'oa' && (
          <div>
            <h3>Online Assessment Pattern</h3>
            <div className="oa-pattern-box">
              <p>{company.aptitudePattern || 'Online assessment details not available. Check GeeksforGeeks for recent interview experiences.'}</p>
            </div>
          </div>
        )}

        {/* HR Questions */}
        {activeTab === 'hr' && (
          <div>
            <h3>Common HR Interview Questions</h3>
            <div className="hr-questions-list">
              {(company.hrQuestions || ['Tell me about yourself', 'Why this company?', 'Where do you see yourself in 5 years?']).map((q, i) => (
                <div key={i} className="hr-question-item">
                  <div className="hr-q-num">Q{i + 1}</div>
                  <p>{q}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Resources */}
        {activeTab === 'resources' && (
          <div>
            <h3>Preparation Resources</h3>
            <div className="resources-grid">
              {(company.resources || []).map((r, i) => (
                <a key={i} href={r.url} target="_blank" rel="noopener noreferrer" className="resource-card">
                  <span className="res-icon">{ICON_MAP[r.type] || '📄'}</span>
                  <div>
                    <p className="res-title">{r.title}</p>
                    <span className="res-type">{r.type}</span>
                  </div>
                  <ExternalLink size={13} className="res-ext" />
                </a>
              ))}
              <a
                href={`https://leetcode.com/company/${company.name?.toLowerCase()}/`}
                target="_blank" rel="noopener noreferrer" className="resource-card"
              >
                <span className="res-icon">🎯</span>
                <div>
                  <p className="res-title">LeetCode {company.name} Questions</p>
                  <span className="res-type">Practice</span>
                </div>
                <ExternalLink size={13} className="res-ext" />
              </a>
              <a
                href={`https://www.geeksforgeeks.org/${company.name?.toLowerCase()}-interview-experience/`}
                target="_blank" rel="noopener noreferrer" className="resource-card"
              >
                <span className="res-icon">📖</span>
                <div>
                  <p className="res-title">GFG {company.name} Interview Experiences</p>
                  <span className="res-type">Interviews</span>
                </div>
                <ExternalLink size={13} className="res-ext" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
