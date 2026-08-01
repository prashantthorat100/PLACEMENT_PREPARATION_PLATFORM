import React from 'react';
import { UserCheck, ShieldAlert, Award } from 'lucide-react';
import './ProfileCompletionBar.jsx'; // Wait, let's create a CSS file instead

export default function ProfileCompletionBar({ profile, stats }) {
  const completion = stats?.profileCompletion || 0;

  const checklist = [
    { key: 'avatar', label: 'Add profile photo', done: !!profile?.userId?.avatar },
    { key: 'phone', label: 'Add contact number', done: !!profile?.phone },
    { key: 'college', label: 'Set your college', done: !!profile?.college },
    { key: 'branch', label: 'Set your academic branch', done: !!profile?.branch },
    { key: 'year', label: 'Set your current college year', done: !!profile?.year },
    { key: 'cgpa', label: 'Set CGPA score', done: profile?.cgpa > 0 },
    { key: 'skills', label: 'Add skills', done: profile?.skills && profile.skills.length > 0 },
    { key: 'linkedIn', label: 'Link your LinkedIn', done: !!profile?.linkedIn },
    { key: 'github', label: 'Link your GitHub', done: !!profile?.github },
    { key: 'targetCompanies', label: 'Set target companies', done: profile?.targetCompanies && profile.targetCompanies.length > 0 }
  ];

  const pending = checklist.filter(item => !item.done);

  return (
    <div className="profile-completion-bar card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={18} style={{ color: 'var(--primary-light)' }} />
          <h3 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Profile Completeness</h3>
        </div>
        <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary-light)', fontFamily: 'Outfit' }}>
          {completion}%
        </span>
      </div>

      {/* Progress tracker bar */}
      <div className="progress-bar" style={{ height: '8px', background: 'var(--bg3)', borderRadius: '999px', overflow: 'hidden', marginBottom: '1rem' }}>
        <div 
          className="progress-fill" 
          style={{ width: `${completion}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 0.4s ease' }}
        />
      </div>

      {pending.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--text2)', fontWeight: 500 }}>
            Complete the following to reach 100% and unlock your personalized dashboard:
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.2rem' }}>
            {pending.map(item => (
              <span 
                key={item.key} 
                className="badge badge-warning" 
                style={{ fontSize: '0.7rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <ShieldAlert size={10} /> {item.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--success)' }}>
          <UserCheck size={14} />
          <span style={{ fontSize: '0.78rem', fontWeight: 500 }}>Excellent! Your profile is 100% complete and fully verified.</span>
        </div>
      )}
    </div>
  );
}
