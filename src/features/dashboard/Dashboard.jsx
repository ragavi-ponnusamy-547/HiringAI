import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { getScoreColor, getRecommendationColor } from '../../lib/constants.js';
import { LayoutDashboard, Users, Trash2, Search, Eye, Plus, Sparkles } from 'lucide-react';
import './dashboard.css';

export default function Dashboard() {
  const { candidates, clearCandidates, loadCandidate } = useApp();
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState('');
  const [recommendationFilter, setRecommendationFilter] = useState('all');

  const filteredCandidates = candidates.filter(candidate => {
    const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          candidate.jobRole.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = recommendationFilter === 'all' || 
                          candidate.recommendation === recommendationFilter;

    return matchesSearch && matchesFilter;
  });

  const handleViewCandidate = (candidate) => {
    loadCandidate(candidate);
    navigate(`/candidate/${candidate.id}`);
  };

  const handleStartNew = () => {
    navigate('/setup');
  };

  return (
    <div className="dashboard-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">Recruiter Dashboard</h1>
          <p className="text-secondary">Track, compare, and manage candidate screening and interview results.</p>
        </div>
        <div className="flex gap-sm">
          {candidates.length > 0 && (
            <button onClick={clearCandidates} className="btn btn-danger">
              <Trash2 size={16} /> Reset All Data
            </button>
          )}
          <button onClick={handleStartNew} className="btn btn-primary">
            <Plus size={16} /> New Assessment
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="dashboard-stats-grid grid mt-xl">
        <div className="card glass-card stat-card flex items-center gap-md">
          <div className="stat-icon-wrapper color-primary">
            <Users size={24} />
          </div>
          <div>
            <span className="text-xs text-secondary font-bold uppercase tracking-wider">Total Candidates</span>
            <div className="stat-value font-bold text-2xl">{candidates.length}</div>
          </div>
        </div>

        <div className="card glass-card stat-card flex items-center gap-md">
          <div className="stat-icon-wrapper color-success">
            <Sparkles size={24} />
          </div>
          <div>
            <span className="text-xs text-secondary font-bold uppercase tracking-wider">Strong Matches</span>
            <div className="stat-value font-bold text-2xl">
              {candidates.filter(c => c.recommendation === 'Strong Match').length}
            </div>
          </div>
        </div>

        <div className="card glass-card stat-card flex items-center gap-md">
          <div className="stat-icon-wrapper color-warning">
            <LayoutDashboard size={24} />
          </div>
          <div>
            <span className="text-xs text-secondary font-bold uppercase tracking-wider">Average Score</span>
            <div className="stat-value font-bold text-2xl">
              {candidates.length > 0
                ? Math.round(candidates.reduce((sum, c) => sum + c.finalScore, 0) / candidates.length)
                : 0}%
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Panel */}
      <div className="card glass-card filter-search-panel mt-lg flex justify-between items-center gap-md p-md flex-wrap">
        <div className="search-box flex items-center gap-sm flex-1">
          <Search size={18} className="text-tertiary" />
          <input 
            type="text" 
            className="input-field border-none py-none" 
            placeholder="Search candidates by name or job role..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-box flex items-center gap-sm">
          <span className="text-xs text-secondary font-bold uppercase tracking-wider">Match Level:</span>
          <select 
            value={recommendationFilter} 
            onChange={(e) => setRecommendationFilter(e.target.value)} 
            className="select-field py-xs text-xs font-semibold"
            style={{ width: '160px', paddingRight: '28px', backgroundPosition: 'right 8px center' }}
          >
            <option value="all">All Recommendations</option>
            <option value="Strong Match">Strong Match</option>
            <option value="Moderate Match">Moderate Match</option>
            <option value="Weak Match">Weak Match</option>
          </select>
        </div>
      </div>

      {/* Candidates List Grid Table */}
      <div className="card glass-card mt-lg p-none overflow-hidden">
        {filteredCandidates.length > 0 ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate Name</th>
                <th>Role Evaluated</th>
                <th>Assessment Date</th>
                <th>Matched Skills</th>
                <th>Final Score</th>
                <th>Recommendation</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCandidates.map(candidate => (
                <tr key={candidate.id}>
                  <td className="font-semibold">{candidate.name}</td>
                  <td>{candidate.jobRole}</td>
                  <td>{new Date(candidate.date).toLocaleDateString()}</td>
                  <td>
                    <div className="flex flex-wrap gap-xs max-w-xs">
                      {(candidate.resumeData?.analysis?.matched || []).slice(0, 3).map(skill => (
                        <span key={skill} className="badge badge-primary lowercase">{skill}</span>
                      ))}
                      {(candidate.resumeData?.analysis?.matched || []).length > 3 && (
                        <span className="text-xs text-tertiary">+{candidate.resumeData.analysis.matched.length - 3} more</span>
                      )}
                    </div>
                  </td>
                  <td style={{ color: getScoreColor(candidate.finalScore) }} className="font-bold">
                    {candidate.finalScore}%
                  </td>
                  <td style={{ color: getRecommendationColor(candidate.recommendation) }} className="font-bold">
                    {candidate.recommendation}
                  </td>
                  <td className="text-right">
                    <button 
                      onClick={() => handleViewCandidate(candidate)} 
                      className="btn btn-secondary btn-sm"
                    >
                      <Eye size={12} /> View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <Users className="empty-state-icon" />
            <h3>No Candidates Evaluated Yet</h3>
            <p>Ready to start screening? Run candidate profiles through the assessment pipeline.</p>
            <button onClick={handleStartNew} className="btn btn-primary mt-md">Start First Interview</button>
          </div>
        )}
      </div>
    </div>
  );
}
