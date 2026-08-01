import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, ArrowRight, Sparkles, UserCheck, ShieldAlert } from 'lucide-react';
import './OnboardingCard.css';

export default function OnboardingCard({ profile, stats }) {
  const completion = stats?.profileCompletion || 0;

  // Checklist steps
  const steps = [
    { label: 'Set your College & Academic Details', done: !!profile?.college },
    { label: 'Add your Skills & Technical Stack', done: profile?.skills && profile.skills.length > 0 },
    { label: 'Add LinkedIn and GitHub Links', done: !!profile?.linkedIn && !!profile?.github },
    { label: 'Define your Target Career Roles & Target Companies', done: profile?.targetCompanies && profile.targetCompanies.length > 0 }
  ];

  return (
    <div className="onboarding-card card animate-fade-in">
      <div className="onboarding-header">
        <div className="onboarding-title-group">
          <div className="onboarding-badge">
            <Sparkles size={14} /> Profile Onboarding
          </div>
          <h2>Complete Your Profile to Unlock Placement Success!</h2>
          <p>Get access to personalized learning roadmaps, AI career recommendations, and accurate readiness tracking.</p>
        </div>
        <div className="onboarding-progress-circle">
          <svg viewBox="0 0 36 36" className="circular-chart">
            <path className="circle-bg"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path className="circle-fill"
              strokeDasharray={`${completion}, 100`}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <text x="18" y="20.35" className="percentage">{completion}%</text>
          </svg>
          <span className="progress-label">Complete</span>
        </div>
      </div>

      <div className="onboarding-body">
        <div className="onboarding-checklist">
          {steps.map((step, idx) => (
            <div className={`checklist-item ${step.done ? 'done' : 'pending'}`} key={idx}>
              {step.done ? (
                <CheckCircle2 className="step-icon done-icon" size={18} />
              ) : (
                <Circle className="step-icon pending-icon" size={18} />
              )}
              <span>{step.label}</span>
            </div>
          ))}
        </div>

        <div className="onboarding-footer">
          <div className="onboarding-benefits">
            <div className="benefit-pill">🚀 Personalized Roadmap</div>
            <div className="benefit-pill">📄 AI Resume Analysis</div>
            <div className="benefit-pill">🏢 Company Matching</div>
          </div>
          <Link to="/student/profile" className="btn btn-primary onboarding-btn">
            Complete Profile Now <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
