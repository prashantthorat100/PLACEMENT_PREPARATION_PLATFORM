import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  User, BookOpen, Briefcase, Link2, Save, Upload, Plus, X, 
  Terminal, Globe, Award, CheckCircle2 
} from 'lucide-react';
import { FaLinkedin, FaGithub } from 'react-icons/fa';
import toast from 'react-hot-toast';

import { fetchProfile, updateProfile } from '../../store/studentSlice';
import api from '../../services/api';
import CollegeSearch from '../../components/profile/CollegeSearch';
import ProfileCompletionBar from '../../components/profile/ProfileCompletionBar';
import './ProfilePage.css';

const BRANCHES = ['CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AIDS', 'AIML', 'DS', 'Cyber', 'Cloud', 'Other'];
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { profile, stats } = useSelector(s => s.student);
  
  const [activeTab, setActiveTab] = useState('personal');
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [personalForm, setPersonalForm] = useState({
    name: '',
    phone: '',
    gender: '',
    dateOfBirth: '',
    avatar: ''
  });

  const [academicForm, setAcademicForm] = useState({
    college: '',
    branch: '',
    year: '',
    cgpa: '',
    backlogs: '',
    graduationYear: ''
  });

  const [professionalForm, setProfessionalForm] = useState({
    bio: '',
    careerGoal: '',
    preferredLocation: '',
    targetRoles: '',
    targetCompanies: '',
    skills: [] // Array of { name, level }
  });

  const [socialForm, setSocialForm] = useState({
    linkedIn: '',
    github: '',
    leetcode: '',
    portfolio: '',
    codeforces: '',
    hackerrank: '',
    geeksforgeeks: ''
  });

  // Skills input helper state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');

  // Load profile data into form states on load
  useEffect(() => {
    dispatch(fetchProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setPersonalForm({
        name: profile.userId?.name || '',
        phone: profile.phone || '',
        gender: profile.gender || '',
        dateOfBirth: profile.dateOfBirth ? profile.dateOfBirth.split('T')[0] : '',
        avatar: profile.userId?.avatar || ''
      });

      setAcademicForm({
        college: profile.college || '',
        branch: profile.branch || '',
        year: profile.year || '',
        cgpa: profile.cgpa || '',
        backlogs: profile.backlogs || 0,
        graduationYear: profile.graduationYear || ''
      });

      setProfessionalForm({
        bio: profile.bio || '',
        careerGoal: profile.careerGoal || '',
        preferredLocation: profile.preferredLocation || '',
        targetRoles: profile.targetRoles?.join(', ') || '',
        targetCompanies: profile.targetCompanies?.join(', ') || '',
        skills: profile.skills || []
      });

      setSocialForm({
        linkedIn: profile.linkedIn || '',
        github: profile.github || '',
        leetcode: profile.leetcode || '',
        portfolio: profile.portfolio || '',
        codeforces: profile.codeforces || '',
        hackerrank: profile.hackerrank || '',
        geeksforgeeks: profile.geeksforgeeks || ''
      });
    }
  }, [profile]);

  // URL pattern validation helper
  const validateUrl = (url, platform) => {
    if (!url) return true; // Optional fields are valid if empty
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
      
      const host = parsed.hostname.toLowerCase();
      if (platform === 'linkedin' && !host.includes('linkedin.com')) return false;
      if (platform === 'github' && !host.includes('github.com')) return false;
      if (platform === 'leetcode' && !host.includes('leetcode.com')) return false;
      if (platform === 'codeforces' && !host.includes('codeforces.com')) return false;
      if (platform === 'hackerrank' && !host.includes('hackerrank.com')) return false;
      if (platform === 'geeksforgeeks' && !host.includes('geeksforgeeks.org')) return false;
      
      return true;
    } catch {
      return false;
    }
  };

  // Profile avatar upload
  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      try {
        const res = await api.put('/student/profile', { avatar: reader.result });
        if (res.data.success) {
          setPersonalForm(prev => ({ ...prev, avatar: res.data.student.userId?.avatar }));
          toast.success('Profile photo uploaded!');
          dispatch(fetchProfile());
        }
      } catch (err) {
        toast.error('Failed to upload photo');
      }
    };
  };

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    if (professionalForm.skills.some(s => s.name.toLowerCase() === newSkillName.trim().toLowerCase())) {
      toast.error('Skill already added!');
      return;
    }
    
    setProfessionalForm(prev => ({
      ...prev,
      skills: [...prev.skills, { name: newSkillName.trim(), level: newSkillLevel }]
    }));
    setNewSkillName('');
  };

  const handleRemoveSkill = (skillName) => {
    setProfessionalForm(prev => ({
      ...prev,
      skills: prev.skills.filter(s => s.name !== skillName)
    }));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Mandatory social URL checks
    if (!socialForm.linkedIn) {
      toast.error('LinkedIn Link is mandatory!');
      setActiveTab('social');
      return;
    }
    if (!socialForm.github) {
      toast.error('GitHub Link is mandatory!');
      setActiveTab('social');
      return;
    }
    if (!socialForm.leetcode) {
      toast.error('LeetCode Profile Link is mandatory!');
      setActiveTab('social');
      return;
    }

    // 2. Validate all social URLs format
    for (const key of Object.keys(socialForm)) {
      if (!validateUrl(socialForm[key], key)) {
        toast.error(`Please input a valid URL for ${key === 'geeksforgeeks' ? 'GeeksforGeeks' : key}!`);
        setActiveTab('social');
        return;
      }
    }

    setIsSaving(true);
    try {
      // Structure profile updates payload
      const updates = {
        // Personal
        phone: personalForm.phone,
        gender: personalForm.gender,
        dateOfBirth: personalForm.dateOfBirth,
        // Academic
        college: academicForm.college,
        branch: academicForm.branch,
        year: parseInt(academicForm.year),
        cgpa: parseFloat(academicForm.cgpa),
        backlogs: parseInt(academicForm.backlogs),
        graduationYear: parseInt(academicForm.graduationYear),
        // Professional
        bio: professionalForm.bio,
        careerGoal: professionalForm.careerGoal,
        preferredLocation: professionalForm.preferredLocation,
        targetRoles: professionalForm.targetRoles.split(',').map(r => r.trim()).filter(Boolean),
        targetCompanies: professionalForm.targetCompanies.split(',').map(c => c.trim()).filter(Boolean),
        skills: professionalForm.skills,
        // Social
        ...socialForm
      };

      await dispatch(updateProfile(updates)).unwrap();
      toast.success('Profile updated successfully!');
      
      // Log activity to contribution heatmap
      await api.post('/student/activity', {
        activityType: 'resume_update',
        count: 1,
        details: 'Updated profile information'
      });

      // Reload profile to refresh completion indicator
      dispatch(fetchProfile());
    } catch (err) {
      toast.error(err || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'personal', label: 'Personal', icon: User },
    { id: 'academic', label: 'Academic', icon: BookOpen },
    { id: 'professional', label: 'Professional', icon: Briefcase },
    { id: 'social', label: 'Social Links', icon: Link2 }
  ];

  return (
    <div className="profile-page animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1>My Student Profile</h1>
        <p style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Keep your details updated so your roadmap remains tailored.</p>
      </div>

      {/* Completion checklist bar */}
      <ProfileCompletionBar profile={profile} stats={stats} />

      <div className="profile-container">
        {/* Sidebar Tabs */}
        <div className="profile-tabs">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`profile-tab-btn ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="profile-form-body card">
          {/* PERSONAL TAB */}
          {activeTab === 'personal' && (
            <div className="tab-pane">
              <h3>Personal Details</h3>
              <div className="avatar-upload-row">
                <div className="avatar-preview-wrapper">
                  {personalForm.avatar ? (
                    <img src={personalForm.avatar} alt="Avatar" className="profile-avatar-img" />
                  ) : (
                    <div className="avatar-placeholder">{personalForm.name?.[0] || 'S'}</div>
                  )}
                  <label htmlFor="avatar-file" className="avatar-upload-overlay">
                    <Upload size={16} />
                  </label>
                  <input 
                    type="file" 
                    id="avatar-file" 
                    accept="image/*" 
                    onChange={handleAvatarUpload} 
                    style={{ display: 'none' }} 
                  />
                </div>
                <div>
                  <p className="upload-title">Profile Image</p>
                  <p className="upload-subtitle">Drag-drop a high resolution JPG or PNG</p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input 
                    type="text" 
                    value={personalForm.name} 
                    onChange={e => setPersonalForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter full name"
                    disabled // Main email/name updated via auth edit
                  />
                </div>
                <div className="form-group">
                  <label>Contact Phone Number</label>
                  <input 
                    type="tel" 
                    value={personalForm.phone} 
                    onChange={e => setPersonalForm(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input 
                    type="date" 
                    value={personalForm.dateOfBirth} 
                    onChange={e => setPersonalForm(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select 
                    value={personalForm.gender} 
                    onChange={e => setPersonalForm(prev => ({ ...prev, gender: e.target.value }))}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ACADEMIC TAB */}
          {activeTab === 'academic' && (
            <div className="tab-pane">
              <h3>Academic Credentials</h3>
              
              <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                <label>College (Engineering Colleges in Maharashtra Only)</label>
                <CollegeSearch 
                  value={academicForm.college} 
                  onChange={(val) => setAcademicForm(prev => ({ ...prev, college: val }))}
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Branch</label>
                  <select 
                    value={academicForm.branch} 
                    onChange={e => setAcademicForm(prev => ({ ...prev, branch: e.target.value }))}
                  >
                    <option value="">Select Branch</option>
                    {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Current Year</label>
                  <select 
                    value={academicForm.year} 
                    onChange={e => setAcademicForm(prev => ({ ...prev, year: e.target.value }))}
                  >
                    <option value="">Select Year</option>
                    <option value="1">1st Year</option>
                    <option value="2">2nd Year</option>
                    <option value="3">3rd Year</option>
                    <option value="4">4th Year</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>CGPA Score (Out of 10.0)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    max="10" 
                    value={academicForm.cgpa} 
                    onChange={e => setAcademicForm(prev => ({ ...prev, cgpa: e.target.value }))}
                    placeholder="Enter CGPA (e.g. 8.42)"
                  />
                </div>
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input 
                    type="number" 
                    value={academicForm.graduationYear} 
                    onChange={e => setAcademicForm(prev => ({ ...prev, graduationYear: e.target.value }))}
                    placeholder="Enter Year (e.g. 2027)"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PROFESSIONAL TAB */}
          {activeTab === 'professional' && (
            <div className="tab-pane">
              <h3>Professional Profile</h3>
              
              <div className="form-group">
                <label>Profile Bio</label>
                <textarea 
                  value={professionalForm.bio} 
                  onChange={e => setProfessionalForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell recruiters about yourself..."
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>Career Goal Statement</label>
                <textarea 
                  value={professionalForm.careerGoal} 
                  onChange={e => setProfessionalForm(prev => ({ ...prev, careerGoal: e.target.value }))}
                  placeholder="What is your immediate placement goal..."
                  rows={2}
                />
              </div>

              {/* Skills Tag Management */}
              <div className="form-group">
                <label>Skills Stack</label>
                <div className="skills-builder">
                  <input 
                    type="text" 
                    placeholder="Add skill (e.g. React, Python)" 
                    value={newSkillName}
                    onChange={e => setNewSkillName(e.target.value)}
                  />
                  <select 
                    value={newSkillLevel}
                    onChange={e => setNewSkillLevel(e.target.value)}
                  >
                    {SKILL_LEVELS.map(level => <option key={level} value={level}>{level}</option>)}
                  </select>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleAddSkill}>
                    <Plus size={14} /> Add
                  </button>
                </div>

                <div className="skills-display-container">
                  {professionalForm.skills.length === 0 ? (
                    <span style={{ color: 'var(--text3)', fontSize: '0.8rem' }}>No skills added. Add skills above.</span>
                  ) : (
                    professionalForm.skills.map(skill => (
                      <span key={skill.name} className="skill-chip">
                        <span>{skill.name}</span>
                        <span className="skill-chip-level">{skill.level}</span>
                        <button type="button" className="skill-remove-btn" onClick={() => handleRemoveSkill(skill.name)}>
                          <X size={10} />
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Target Role (comma separated)</label>
                  <input 
                    type="text" 
                    value={professionalForm.targetRoles} 
                    onChange={e => setProfessionalForm(prev => ({ ...prev, targetRoles: e.target.value }))}
                    placeholder="SDE, Backend Engineer, Analyst"
                  />
                </div>
                <div className="form-group">
                  <label>Target Company (comma separated)</label>
                  <input 
                    type="text" 
                    value={professionalForm.targetCompanies} 
                    onChange={e => setProfessionalForm(prev => ({ ...prev, targetCompanies: e.target.value }))}
                    placeholder="Google, Amazon, TCS"
                  />
                </div>
                <div className="form-group">
                  <label>Preferred Location</label>
                  <input 
                    type="text" 
                    value={professionalForm.preferredLocation} 
                    onChange={e => setProfessionalForm(prev => ({ ...prev, preferredLocation: e.target.value }))}
                    placeholder="Pune, Bangalore, Remote"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SOCIAL LINKS TAB */}
          {activeTab === 'social' && (
            <div className="tab-pane">
              <h3>Coding & Professional Profiles</h3>
              <p style={{ fontSize: '0.78rem', color: 'var(--text3)', marginBottom: '1.25rem' }}>
                * LinkedIn, GitHub, and LeetCode link validation is mandatory to track roadmap performance.
              </p>

              <div className="social-links-grid">
                <div className="form-group social-form-group">
                  <label className="social-label"><FaLinkedin size={16} /> LinkedIn Link (Mandatory)</label>
                  <input 
                    type="url" 
                    value={socialForm.linkedIn} 
                    onChange={e => setSocialForm(prev => ({ ...prev, linkedIn: e.target.value }))}
                    placeholder="https://linkedin.com/in/yourprofile"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><FaGithub size={16} /> GitHub Link (Mandatory)</label>
                  <input 
                    type="url" 
                    value={socialForm.github} 
                    onChange={e => setSocialForm(prev => ({ ...prev, github: e.target.value }))}
                    placeholder="https://github.com/yourusername"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><Terminal size={16} /> LeetCode Link (Mandatory)</label>
                  <input 
                    type="url" 
                    value={socialForm.leetcode} 
                    onChange={e => setSocialForm(prev => ({ ...prev, leetcode: e.target.value }))}
                    placeholder="https://leetcode.com/yourusername"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><Globe size={16} /> Portfolio Website Link (Optional)</label>
                  <input 
                    type="url" 
                    value={socialForm.portfolio} 
                    onChange={e => setSocialForm(prev => ({ ...prev, portfolio: e.target.value }))}
                    placeholder="https://yourportfolio.me"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><Award size={16} /> Codeforces Link (Optional)</label>
                  <input 
                    type="url" 
                    value={socialForm.codeforces} 
                    onChange={e => setSocialForm(prev => ({ ...prev, codeforces: e.target.value }))}
                    placeholder="https://codeforces.com/profile/username"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><Award size={16} /> HackerRank Link (Optional)</label>
                  <input 
                    type="url" 
                    value={socialForm.hackerrank} 
                    onChange={e => setSocialForm(prev => ({ ...prev, hackerrank: e.target.value }))}
                    placeholder="https://hackerrank.com/username"
                  />
                </div>
                <div className="form-group social-form-group">
                  <label className="social-label"><Award size={16} /> GeeksforGeeks Link (Optional)</label>
                  <input 
                    type="url" 
                    value={socialForm.geeksforgeeks} 
                    onChange={e => setSocialForm(prev => ({ ...prev, geeksforgeeks: e.target.value }))}
                    placeholder="https://auth.geeksforgeeks.org/user/username"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Form Actions footer */}
          <div className="profile-form-footer">
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={isSubmittingTodo || isSaving}
            >
              <Save size={16} /> {isSaving ? 'Saving Changes...' : 'Save Profile Details'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
