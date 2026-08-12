import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, Building2, Filter, MapPin, DollarSign,
  Calendar, ChevronRight, Sparkles, ExternalLink, Star,
  Zap, Award, BookOpen
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import './CompaniesPage.css';

// Curated fallback companies for when DB is empty
const CURATED_COMPANIES = [
  { _id: 'google', name: 'Google', type: 'Product', ctc: '₹25-45 LPA', logo: null, difficulty: 'Very Hard', badge: '🏆 FAANG', eligibility: { cgpa: 7.5 }, locations: ['Bangalore', 'Hyderabad'], roles: ['SDE', 'ML Engineer'], isActive: true },
  { _id: 'amazon', name: 'Amazon', type: 'Product', ctc: '₹20-38 LPA', logo: null, difficulty: 'Hard', badge: '🏆 FAANG', eligibility: { cgpa: 7.0 }, locations: ['Bangalore', 'Hyderabad', 'Chennai'], roles: ['SDE', 'SDE-2'], isActive: true },
  { _id: 'microsoft', name: 'Microsoft', type: 'Product', ctc: '₹20-40 LPA', logo: null, difficulty: 'Hard', badge: '🏆 FAANG', eligibility: { cgpa: 7.5 }, locations: ['Bangalore', 'Hyderabad'], roles: ['SDE', 'PM'], isActive: true },
  { _id: 'adobe', name: 'Adobe', type: 'Product', ctc: '₹18-30 LPA', logo: null, difficulty: 'Medium-Hard', badge: '⭐ Tier 1', eligibility: { cgpa: 7.0 }, locations: ['Noida', 'Bangalore'], roles: ['SDE', 'R&D Engineer'], isActive: true },
  { _id: 'flipkart', name: 'Flipkart', type: 'Product', ctc: '₹18-32 LPA', logo: null, difficulty: 'Hard', badge: '⭐ Tier 1', eligibility: { cgpa: 7.0 }, locations: ['Bangalore'], roles: ['SDE'], isActive: true },
  { _id: 'atlassian', name: 'Atlassian', type: 'Product', ctc: '₹20-35 LPA', logo: null, difficulty: 'Hard', badge: '⭐ Tier 1', eligibility: { cgpa: 7.0 }, locations: ['Bangalore', 'Remote'], roles: ['SDE', 'DevOps'], isActive: true },
  { _id: 'walmart', name: 'Walmart Labs', type: 'Product', ctc: '₹18-30 LPA', logo: null, difficulty: 'Medium', badge: '⭐ Tier 1', eligibility: { cgpa: 6.5 }, locations: ['Bangalore'], roles: ['SDE', 'Data Engineer'], isActive: true },
  { _id: 'oracle', name: 'Oracle', type: 'Product', ctc: '₹14-22 LPA', logo: null, difficulty: 'Medium', badge: '⭐ Tier 2', eligibility: { cgpa: 6.5 }, locations: ['Bangalore', 'Hyderabad'], roles: ['SDE', 'DBA'], isActive: true },
  { _id: 'tcs', name: 'TCS', type: 'Service', ctc: '₹3.5-7 LPA', logo: null, difficulty: 'Easy', badge: '🟢 Mass Recruiter', eligibility: { cgpa: 6.0 }, locations: ['PAN India'], roles: ['System Engineer', 'Analyst'], isActive: true },
  { _id: 'infosys', name: 'Infosys', type: 'Service', ctc: '₹3.6-6.5 LPA', logo: null, difficulty: 'Easy', badge: '🟢 Mass Recruiter', eligibility: { cgpa: 6.0 }, locations: ['PAN India'], roles: ['Systems Engineer', 'Specialist'], isActive: true },
  { _id: 'accenture', name: 'Accenture', type: 'Service', ctc: '₹4.5-8 LPA', logo: null, difficulty: 'Easy-Medium', badge: '🟢 Mass Recruiter', eligibility: { cgpa: 6.0 }, locations: ['PAN India'], roles: ['Associate', 'Developer'], isActive: true },
  { _id: 'capgemini', name: 'Capgemini', type: 'Service', ctc: '₹4-7 LPA', logo: null, difficulty: 'Easy', badge: '🟢 Mass Recruiter', eligibility: { cgpa: 6.0 }, locations: ['Pune', 'Mumbai', 'Hyderabad'], roles: ['Analyst', 'Developer'], isActive: true },
  { _id: 'cognizant', name: 'Cognizant', type: 'Service', ctc: '₹4-7 LPA', logo: null, difficulty: 'Easy', badge: '🟢 Mass Recruiter', eligibility: { cgpa: 6.0 }, locations: ['PAN India'], roles: ['Programmer Analyst'], isActive: true },
  { _id: 'salesforce', name: 'Salesforce', type: 'Product', ctc: '₹16-28 LPA', logo: null, difficulty: 'Medium-Hard', badge: '⭐ Tier 1', eligibility: { cgpa: 7.0 }, locations: ['Hyderabad', 'Bangalore'], roles: ['SDE', 'Platform Engineer'], isActive: true },
];

const TYPE_FILTERS = ['All', 'Product', 'Service', 'Startup', 'MNC'];
const DIFFICULTY_COLOR = {
  'Very Hard': 'var(--danger)', 'Hard': '#f97316', 'Medium-Hard': 'var(--warning)',
  'Medium': 'var(--accent)', 'Easy-Medium': 'var(--success)', 'Easy': 'var(--text3)'
};

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => { fetchCompanies(); }, []);

  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies');
      if (res.data.success && res.data.companies.length > 0) {
        setCompanies(res.data.companies);
      } else {
        // Use curated list if DB is empty
        setCompanies(CURATED_COMPANIES);
      }
    } catch {
      setCompanies(CURATED_COMPANIES);
    } finally {
      setLoading(false);
    }
  };

  const filtered = companies.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'All' || c.type === typeFilter;
    return matchSearch && matchType;
  });

  const stats = {
    total: companies.length,
    product: companies.filter(c => c.type === 'Product').length,
    service: companies.filter(c => c.type === 'Service').length,
    active: companies.filter(c => c.isActive).length,
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', flexDirection: 'column', gap: '1rem' }}>
        <div className="spinner animate-spin" />
        <p style={{ color: 'var(--text3)' }}>Loading companies...</p>
      </div>
    );
  }

  return (
    <div className="companies-page animate-fade-in">
      <div className="companies-header">
        <div>
          <h1>Company Directory</h1>
          <p className="companies-sub">Explore placement companies, interview patterns, and preparation resources</p>
        </div>
        <div className="companies-stats">
          <div className="co-stat"><span>{stats.total}</span><label>Companies</label></div>
          <div className="co-stat"><span>{stats.product}</span><label>Product</label></div>
          <div className="co-stat"><span>{stats.service}</span><label>Service</label></div>
          <div className="co-stat"><span style={{ color: 'var(--success)' }}>{stats.active}</span><label>Active</label></div>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="companies-controls">
        <div className="companies-search">
          <Search size={16} className="co-search-icon" />
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="type-filters">
          {TYPE_FILTERS.map(t => (
            <button
              key={t}
              className={`type-filter-btn ${typeFilter === t ? 'active' : ''}`}
              onClick={() => setTypeFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Company Grid */}
      {filtered.length === 0 ? (
        <div className="companies-empty card">
          <Building2 size={40} />
          <p>No companies match your search</p>
        </div>
      ) : (
        <div className="companies-grid">
          {filtered.map(company => (
            <Link
              key={company._id}
              to={`/student/companies/${company._id}`}
              className="company-card card"
            >
              <div className="company-card-top">
                <div className="company-logo-wrap">
                  {company.logo ? (
                    <img src={company.logo} alt={company.name} />
                  ) : (
                    <span className="company-logo-letter">{company.name[0]}</span>
                  )}
                </div>
                <div className="company-card-info">
                  <h3>{company.name}</h3>
                  <span className={`type-badge type-${company.type?.toLowerCase()}`}>{company.type}</span>
                </div>
                {company.badge && <span className="company-badge">{company.badge}</span>}
              </div>

              <div className="company-card-body">
                {company.ctc && (
                  <div className="company-detail">
                    <DollarSign size={13} />
                    <span>{company.ctc}</span>
                  </div>
                )}
                {company.locations?.length > 0 && (
                  <div className="company-detail">
                    <MapPin size={13} />
                    <span>{company.locations.slice(0, 2).join(', ')}</span>
                  </div>
                )}
                {company.difficulty && (
                  <div className="company-detail">
                    <Zap size={13} />
                    <span style={{ color: DIFFICULTY_COLOR[company.difficulty] || 'var(--text2)' }}>
                      {company.difficulty} Difficulty
                    </span>
                  </div>
                )}
                {company.eligibility?.cgpa && (
                  <div className="company-detail">
                    <Award size={13} />
                    <span>Min CGPA: {company.eligibility.cgpa}</span>
                  </div>
                )}
              </div>

              <div className="company-card-footer">
                <div className="company-roles">
                  {(company.roles || []).slice(0, 2).map(r => (
                    <span key={r} className="role-chip">{r}</span>
                  ))}
                </div>
                <div className="view-details">
                  View Details <ChevronRight size={14} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
