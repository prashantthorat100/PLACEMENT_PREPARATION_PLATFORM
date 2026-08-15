import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import {
  Mic, MicOff, Send, RotateCcw, CheckCircle2, ChevronRight,
  Sparkles, Clock, Award, Target, AlertCircle, Play, Volume2,
  BookOpen, BarChart2, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './MockInterviewPage.css';

const ROLES = [
  'Software Engineer', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'ML Engineer', 'DevOps Engineer', 'Data Analyst'
];
const COMPANIES = [
  'Google', 'Amazon', 'Microsoft', 'Adobe', 'Flipkart', 'Walmart',
  'TCS', 'Infosys', 'Accenture', 'General SDE Preparation'
];

const MAX_QUESTIONS = 5;

const MarkdownContent = ({ content }) => (
  <ReactMarkdown
    className="interview-markdown"
    components={{
      code({ node, className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || '');
        const isBlock = node?.position?.start?.line !== node?.position?.end?.line || match;
        return isBlock && match ? (
          <SyntaxHighlighter style={oneDark} language={match[1]} PreTag="div"
            customStyle={{ margin: '0.5rem 0', borderRadius: 8, fontSize: '0.82rem' }} {...props}>
            {String(children).replace(/\n$/, '')}
          </SyntaxHighlighter>
        ) : (
          <code className="interview-inline-code" {...props}>{children}</code>
        );
      }
    }}
  >
    {content}
  </ReactMarkdown>
);

export default function MockInterviewPage() {
  const [phase, setPhase] = useState('setup'); // setup | interview | results
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [targetCompany, setTargetCompany] = useState('General SDE Preparation');

  // Interview state
  const [sessionId, setSessionId] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [stage, setStage] = useState('question'); // question | answering | feedback
  const [scores, setScores] = useState([]); // track scores per question

  // Results state
  const [averageScore, setAverageScore] = useState(0);

  const abortRef = useRef(null);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentQuestion, feedback, streamingText]);

  const streamFromAPI = useCallback(async (body, onChunk, onDone, onError) => {
    const token = localStorage.getItem('token');
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ai/mock-interview`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!res.ok) { const d = await res.json(); throw new Error(d.message); }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === 'session') { setSessionId(data.sessionId); }
            else if (data.type === 'chunk') { onChunk(data.text); }
            else if (data.type === 'done') { onDone(data.sessionId); }
            else if (data.type === 'error') { onError(data.message); }
          } catch { /* ignore parse errors */ }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') onError(err.message);
    }
  }, []);

  const fetchQuestion = useCallback(async (qIndex) => {
    setIsStreaming(true);
    setStreamingText('');
    setStage('question');
    setAnswer('');
    setFeedback('');

    let accumulated = '';
    await streamFromAPI(
      { questionIndex: qIndex, sessionId, targetRole, targetCompany },
      (text) => { accumulated += text; setStreamingText(accumulated); },
      () => { setCurrentQuestion(accumulated); setIsStreaming(false); setStage('answering'); setStreamingText(''); },
      (err) => { toast.error(err || 'Failed to generate question'); setIsStreaming(false); }
    );
  }, [sessionId, targetRole, targetCompany, streamFromAPI]);

  const startInterview = async () => {
    setPhase('interview');
    setQuestionIndex(0);
    setScores([]);
    await fetchQuestion(0);
  };

  const submitAnswer = async () => {
    if (!answer.trim()) { toast.error('Please type your answer before submitting'); return; }
    setStage('feedback');
    setIsStreaming(true);
    setStreamingText('');

    let accumulated = '';
    await streamFromAPI(
      { answer: answer.trim(), questionIndex, sessionId, targetRole, targetCompany },
      (text) => { accumulated += text; setStreamingText(accumulated); },
      () => {
        setFeedback(accumulated);
        setIsStreaming(false);
        setStreamingText('');

        // Extract score from feedback
        const scoreMatch = accumulated.match(/Score:\s*(\d+)\s*\/\s*10/i);
        const score = scoreMatch ? parseInt(scoreMatch[1]) : 6;
        setScores(prev => [...prev, score]);

        // Log activity
        api.post('/student/activity', {
          activityType: 'mock_interview',
          count: 1,
          details: `Mock interview Q${questionIndex + 1} at ${targetCompany}`
        }).catch(() => {});
      },
      (err) => { toast.error(err || 'Failed to get feedback'); setIsStreaming(false); }
    );
  };

  const nextQuestion = async () => {
    if (questionIndex + 1 >= MAX_QUESTIONS) {
      // End of interview
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) || 0;
      setAverageScore(avg);
      setPhase('results');
    } else {
      const nextQ = questionIndex + 1;
      setQuestionIndex(nextQ);
      await fetchQuestion(nextQ);
    }
  };

  const resetInterview = () => {
    if (abortRef.current) abortRef.current.abort();
    setPhase('setup');
    setSessionId(null);
    setQuestionIndex(0);
    setCurrentQuestion('');
    setAnswer('');
    setFeedback('');
    setStreamingText('');
    setScores([]);
    setStage('question');
  };

  // ─── SETUP PHASE ────────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className="mock-page animate-fade-in">
        <div className="mock-setup card">
          <div className="mock-setup-header">
            <div className="mock-ai-badge"><Sparkles size={14} /> AI-Powered</div>
            <h1>Mock Interview Simulator</h1>
            <p>Practice real interview scenarios with AI-generated questions and personalized feedback powered by Gemini 2.0</p>
          </div>

          <div className="mock-features">
            {[
              { icon: '🎯', title: '5 Targeted Questions', desc: 'Role + company specific problems' },
              { icon: '🤖', title: 'Instant AI Feedback', desc: 'Score, strengths & improvements' },
              { icon: '📊', title: 'Performance Report', desc: 'Track your interview readiness' },
            ].map((f, i) => (
              <div key={i} className="mock-feature-card">
                <span className="feature-emoji">{f.icon}</span>
                <div>
                  <p className="feature-title">{f.title}</p>
                  <p className="feature-desc">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mock-config">
            <div className="form-group">
              <label>Target Role</label>
              <select value={targetRole} onChange={e => setTargetRole(e.target.value)}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Target Company</label>
              <select value={targetCompany} onChange={e => setTargetCompany(e.target.value)}>
                {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <button className="btn btn-primary mock-start-btn" onClick={startInterview}>
            <Play size={16} /> Start Mock Interview <ArrowRight size={16} />
          </button>

          <p className="mock-disclaimer">
            Interview session: {MAX_QUESTIONS} questions · ~20–30 minutes · Personalized to your profile
          </p>
        </div>
      </div>
    );
  }

  // ─── RESULTS PHASE ───────────────────────────────────────────────
  if (phase === 'results') {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) || 0;
    const readiness = avg >= 8 ? 'Excellent' : avg >= 6 ? 'Good' : avg >= 4 ? 'Needs Practice' : 'Needs More Work';
    const readinessColor = avg >= 8 ? '#10b981' : avg >= 6 ? '#06b6d4' : avg >= 4 ? '#f59e0b' : '#ef4444';

    return (
      <div className="mock-page animate-fade-in">
        <div className="mock-results card">
          <div className="results-header">
            <div className="results-badge">🎉 Interview Complete!</div>
            <h2>Performance Report</h2>
            <p>{targetRole} Interview · {targetCompany}</p>
          </div>

          <div className="results-score-ring">
            <div className="score-ring" style={{ '--score': avg, '--score-color': readinessColor }}>
              <span className="score-num">{avg}</span>
              <span className="score-den">/10</span>
            </div>
            <p className="readiness-label" style={{ color: readinessColor }}>{readiness}</p>
          </div>

          <div className="results-breakdown">
            {scores.map((s, i) => (
              <div key={i} className="score-bar-row">
                <span>Question {i + 1}</span>
                <div className="score-bar-track">
                  <div className="score-bar-fill" style={{ width: `${s * 10}%`, background: s >= 7 ? '#10b981' : s >= 5 ? '#f59e0b' : '#ef4444' }} />
                </div>
                <span className="score-val">{s}/10</span>
              </div>
            ))}
          </div>

          <div className="results-actions">
            <button className="btn btn-primary" onClick={resetInterview}>
              <RotateCcw size={15} /> Retake Interview
            </button>
            <button className="btn btn-ghost" onClick={() => {
              api.post('/student/activity', {
                activityType: 'mock_interview',
                count: 1,
                details: `Completed ${targetCompany} mock interview. Score: ${avg}/10`
              });
              resetInterview();
            }}>
              Save & Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─── INTERVIEW PHASE ─────────────────────────────────────────────
  return (
    <div className="mock-page animate-fade-in">
      {/* Progress Bar */}
      <div className="mock-progress-header">
        <div className="progress-info">
          <span className="mock-company-badge"><Sparkles size={12} /> {targetCompany} · {targetRole}</span>
          <span className="question-counter">Question {questionIndex + 1} of {MAX_QUESTIONS}</span>
        </div>
        <div className="mock-progress-bar">
          <div className="mock-progress-fill" style={{ width: `${((questionIndex) / MAX_QUESTIONS) * 100}%` }} />
        </div>
        <button className="end-interview-btn" onClick={resetInterview}>End Interview</button>
      </div>

      <div className="mock-interview-layout">
        {/* Question Panel */}
        <div className="mock-question-panel card">
          <div className="question-panel-header">
            <div className="q-badge">Q{questionIndex + 1}</div>
            <h3>Interview Question</h3>
          </div>
          <div className="question-content">
            {isStreaming && stage === 'question' ? (
              <div>
                <MarkdownContent content={streamingText || '...'} />
                <div className="thinking-dots"><span /><span /><span /></div>
              </div>
            ) : currentQuestion ? (
              <MarkdownContent content={currentQuestion} />
            ) : (
              <div className="question-placeholder">
                <div className="spinner animate-spin" />
                <p>Generating question...</p>
              </div>
            )}
          </div>

          {/* Answer Box */}
          {stage === 'answering' && (
            <div className="answer-section">
              <label>Your Answer</label>
              <textarea
                ref={textareaRef}
                className="answer-textarea"
                value={answer}
                onChange={e => setAnswer(e.target.value)}
                placeholder="Type your answer here... Explain your approach, thought process, and solution clearly."
                rows={8}
                disabled={isStreaming}
              />
              <div className="answer-actions">
                <span className="answer-hint">💡 Tip: Think out loud and explain your reasoning step by step</span>
                <button
                  className="btn btn-primary"
                  onClick={submitAnswer}
                  disabled={!answer.trim() || isStreaming}
                >
                  <Send size={15} /> Submit Answer
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Feedback Panel */}
        <div className="mock-feedback-panel card">
          <div className="feedback-panel-header">
            <Award size={16} style={{ color: 'var(--primary-light)' }} />
            <h3>AI Feedback</h3>
          </div>

          {stage === 'question' || (stage === 'answering' && !isStreaming) ? (
            <div className="feedback-placeholder">
              <BarChart2 size={36} className="feedback-placeholder-icon" />
              <p>Submit your answer to receive AI-powered feedback</p>
              <span>Feedback includes score, strengths, improvements, and model answer approach</span>
            </div>
          ) : isStreaming && stage === 'feedback' ? (
            <div className="feedback-streaming">
              <MarkdownContent content={streamingText || '...'} />
              <div className="thinking-dots"><span /><span /><span /></div>
            </div>
          ) : feedback ? (
            <div className="feedback-content">
              <MarkdownContent content={feedback} />
              <div className="feedback-nav">
                {questionIndex + 1 < MAX_QUESTIONS ? (
                  <button className="btn btn-primary" onClick={nextQuestion}>
                    Next Question <ChevronRight size={15} />
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={nextQuestion}>
                    View Results <Award size={15} />
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div ref={messagesEndRef} />
    </div>
  );
}
