import React, { useState, useEffect } from 'react';
import { Trophy, Award, Zap, Code2, Flame, Star, Filter, Search, Crown } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './LeaderboardPage.css';

const BRANCHES = ['All', 'CSE', 'IT', 'ECE', 'EEE', 'ME', 'CE', 'AIDS', 'AIML', 'DS'];
const YEARS = ['All', '1', '2', '3', '4'];

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState(null);
  const [myXP, setMyXP] = useState(0);
  const [branch, setBranch] = useState('All');
  const [year, setYear] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchLeaderboard(); }, [branch, year]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const params = {};
      if (branch !== 'All') params.branch = branch;
      if (year !== 'All') params.year = year;
      const res = await api.get('/student/leaderboard', { params });
      if (res.data.success) {
        setLeaderboard(res.data.leaderboard || []);
        setMyRank(res.data.myRank);
        setMyXP(res.data.myXP || 0);
      }
    } catch {
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const filtered = leaderboard.filter(s =>
    !search || s.name.toLowerCase().includes(search.toLowerCase())
    || s.college?.toLowerCase().includes(search.toLowerCase())
  );

  const top3 = filtered.slice(0, 3);
  const rest = filtered.slice(3);

  const getRankMedal = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  return (
    <div className="lb-page animate-fade-in">
      <div className="lb-header">
        <div>
          <h1>🏆 Leaderboard</h1>
          <p className="lb-sub">Top performers ranked by Preparation XP</p>
        </div>
        {myRank && (
          <div className="my-rank-card">
            <div className="my-rank-icon"><Star size={18} /></div>
            <div>
              <p className="my-rank-label">Your Rank</p>
              <p className="my-rank-val">#{myRank}</p>
            </div>
            <div className="my-rank-xp">
              <Zap size={14} />
              <span>{myXP.toLocaleString()} XP</span>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="lb-filters">
        <div className="lb-search">
          <Search size={15} />
          <input
            type="text" placeholder="Search by name or college..."
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="lb-filter-group">
          <label>Branch</label>
          <select value={branch} onChange={e => setBranch(e.target.value)}>
            {BRANCHES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div className="lb-filter-group">
          <label>Year</label>
          <select value={year} onChange={e => setYear(e.target.value)}>
            {YEARS.map(y => <option key={y} value={y}>{y === 'All' ? 'All Years' : `Year ${y}`}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="lb-loading">
          <div className="spinner animate-spin" />
          <p>Loading leaderboard...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="lb-empty card">
          <Trophy size={40} />
          <h3>No students found</h3>
          <p>Be the first to earn XP and appear on the leaderboard!</p>
        </div>
      ) : (
        <>
          {/* Podium Top 3 */}
          {top3.length > 0 && (
            <div className="lb-podium">
              {/* 2nd place */}
              {top3[1] && (
                <div className="podium-card podium-2">
                  <div className="podium-avatar">
                    {top3[1].avatar ? <img src={top3[1].avatar} alt={top3[1].name} /> : <span>{top3[1].name?.[0]}</span>}
                  </div>
                  <div className="podium-medal">🥈</div>
                  <p className="podium-name">{top3[1].name}</p>
                  <p className="podium-xp"><Zap size={12} /> {top3[1].xp?.toLocaleString()}</p>
                  <div className="podium-pillar podium-pillar-2">2</div>
                </div>
              )}
              {/* 1st place */}
              {top3[0] && (
                <div className="podium-card podium-1">
                  <div className="crown-icon"><Crown size={22} /></div>
                  <div className="podium-avatar podium-avatar-1">
                    {top3[0].avatar ? <img src={top3[0].avatar} alt={top3[0].name} /> : <span>{top3[0].name?.[0]}</span>}
                  </div>
                  <div className="podium-medal">🥇</div>
                  <p className="podium-name">{top3[0].name}</p>
                  <p className="podium-xp"><Zap size={12} /> {top3[0].xp?.toLocaleString()}</p>
                  <div className="podium-pillar podium-pillar-1">1</div>
                </div>
              )}
              {/* 3rd place */}
              {top3[2] && (
                <div className="podium-card podium-3">
                  <div className="podium-avatar">
                    {top3[2].avatar ? <img src={top3[2].avatar} alt={top3[2].name} /> : <span>{top3[2].name?.[0]}</span>}
                  </div>
                  <div className="podium-medal">🥉</div>
                  <p className="podium-name">{top3[2].name}</p>
                  <p className="podium-xp"><Zap size={12} /> {top3[2].xp?.toLocaleString()}</p>
                  <div className="podium-pillar podium-pillar-3">3</div>
                </div>
              )}
            </div>
          )}

          {/* Full Table */}
          <div className="lb-table card">
            <div className="lb-table-header">
              <span>Rank</span>
              <span>Student</span>
              <span>Branch</span>
              <span>XP</span>
              <span>Level</span>
              <span>Problems</span>
              <span>Streak</span>
            </div>
            {filtered.map((student, i) => (
              <div
                key={i}
                className={`lb-table-row ${student.isCurrentUser ? 'current-user' : ''}`}
              >
                <span className="lb-rank">
                  {typeof student.rank === 'number' && student.rank <= 3
                    ? <span className="medal">{getRankMedal(student.rank)}</span>
                    : <span className="rank-num">#{student.rank}</span>
                  }
                </span>
                <div className="lb-student">
                  <div className="lb-avatar">
                    {student.avatar ? <img src={student.avatar} alt={student.name} /> : <span>{student.name?.[0]}</span>}
                  </div>
                  <div>
                    <p className="lb-name">
                      {student.name}
                      {student.isCurrentUser && <span className="you-badge">You</span>}
                    </p>
                    <p className="lb-college">{student.college?.slice(0, 30)}{student.college?.length > 30 ? '…' : ''}</p>
                  </div>
                </div>
                <span className="lb-branch">
                  <span className="branch-tag">{student.branch}</span>
                  <span className="year-tag">Y{student.year}</span>
                </span>
                <span className="lb-xp"><Zap size={13} /> {student.xp?.toLocaleString()}</span>
                <span className="lb-level">
                  <Award size={13} /> Lv.{student.level}
                </span>
                <span className="lb-solved"><Code2 size={13} /> {student.codingSolved}</span>
                <span className="lb-streak"><Flame size={13} /> {student.streak}d</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
