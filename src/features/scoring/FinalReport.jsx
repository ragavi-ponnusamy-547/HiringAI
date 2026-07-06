import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { getScoreColor, getScoreLabel, getRecommendationColor } from '../../lib/constants.js';
import { ArrowRight, LayoutDashboard, FileJson, Award, ShieldCheck, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';
import './scoring.css';

export default function FinalReport() {
  const { currentCandidate, resetSession } = useApp();
  const navigate = useNavigate();

  if (!currentCandidate) {
    return (
      <div className="empty-state animate-fadeIn">
        <Award className="empty-state-icon" />
        <h3>No Session Active</h3>
        <p>No active interview assessment report has been generated yet.</p>
        <button onClick={() => navigate('/setup')} className="btn btn-primary mt-md">Start Assessment</button>
      </div>
    );
  }

  const { name, date, scores, finalScore, recommendation, resumeData, transcript } = currentCandidate;

  // Compile detailed strengths and weaknesses dynamically
  const strengths = [];
  const weaknesses = [];

  if (scores.resume >= 70) strengths.push('Strong resume qualifications and alignment with Job Profile requirements.');
  else if (scores.resume < 45) weaknesses.push('Qualifications in resume have minor gaps relative to role needs.');

  if (scores.communication >= 75) strengths.push('Excellent communication depth, reasoning structure, and explanation flow.');
  else if (scores.communication < 50) weaknesses.push('Communication depth can be improved with specific examples.');

  if (scores.technical >= 75) strengths.push('Very good technical capability and core programming concept understanding.');
  else if (scores.technical < 45) weaknesses.push('Fundamental technical concepts could be stronger.');

  if (scores.coding >= 75) strengths.push('Excellent problem solving, code correctness, and clean execution.');
  else if (scores.coding < 45) weaknesses.push('Coding implementation failed test suites or lacked detailed execution logic.');

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      resume_score: scores.resume || 0,
      communication_score: scores.communication || 0,
      technical_score: scores.technical || 0,
      coding_score: scores.coding || 0,
      mcq_score: scores.mcq || 0,
      hr_score: scores.hr || 0,
      final_score: finalScore,
      matched_skills: resumeData?.analysis?.matched || [],
      missing_skills: resumeData?.analysis?.missing || [],
      strengths,
      weaknesses: weaknesses.length > 0 ? weaknesses : ['None'],
      recommendation,
      detailed_feedback: `Candidate ${name} completed all rounds with a final weighted score of ${finalScore}%. The candidate showed strongest results in ${scores.coding >= scores.communication ? 'technical execution' : 'communication skills'}.`
    }, null, 2));

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `hireai_${name.toLowerCase().replace(/\s+/g, '_')}_report.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFinish = () => {
    resetSession();
    navigate('/dashboard');
  };

  return (
    <div className="final-report-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">Evaluation Report</h1>
          <p className="text-secondary">Summary and recommendations compiled across all assessment rounds.</p>
        </div>
        <div className="flex gap-sm">
          <button onClick={handleExportJSON} className="btn btn-secondary">
            <FileJson size={16} /> Export JSON
          </button>
          <button onClick={handleFinish} className="btn btn-primary">
            Go to Dashboard <LayoutDashboard size={16} />
          </button>
        </div>
      </div>

      <div className="report-main-grid grid mt-xl">
        {/* Core summary badge */}
        <div className="card glass-card result-summary-card flex flex-col justify-between items-center text-center p-xl">
          <div>
            <span className="text-xs text-secondary font-bold uppercase tracking-wider">Candidate Score</span>
            <div className="score-value gradient-text mt-sm">{finalScore}%</div>
            
            <div className="recommendation-badge mt-md" style={{ color: getRecommendationColor(recommendation), borderColor: getRecommendationColor(recommendation) }}>
              {recommendation}
            </div>
          </div>

          <div className="candidate-info-block border-top-primary pt-md mt-lg w-full">
            <h3>{name}</h3>
            <span className="text-xs text-secondary mt-xs block">Date: {new Date(date).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Breakdown bar details */}
        <div className="card glass-card rounds-breakdown-card p-xl">
          <h2>Rounds Breakdown</h2>
          <p className="text-secondary text-sm mb-lg">Weighted breakdown scores of each assessment module.</p>

          <div className="rounds-list-eval flex flex-col gap-md">
            {[
              { id: 'resume', name: 'Resume Screening (15%)', score: scores.resume },
              { id: 'communication', name: 'Communication Assessment (15%)', score: scores.communication },
              { id: 'technical', name: 'Technical Concept Round (25%)', score: scores.technical },
              { id: 'coding', name: 'Coding Sandbox Round (25%)', score: scores.coding },
              { id: 'mcq', name: 'MCQ Aptitude Round (10%)', score: scores.mcq },
              { id: 'hr', name: 'HR Behavioral Round (10%)', score: scores.hr }
            ].map(round => (
              <div key={round.id} className="round-progress-item">
                <div className="flex justify-between text-sm mb-xs">
                  <span className="font-semibold">{round.name}</span>
                  <span style={{ color: getScoreColor(round.score) }} className="font-bold">
                    {round.score !== null ? `${round.score}%` : 'Skipped'}
                  </span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: `${round.score || 0}%`,
                      background: getScoreColor(round.score)
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="report-feedback-grid grid mt-lg">
        {/* Key Strengths */}
        <div className="card glass-card section-card">
          <h3 className="flex items-center gap-xs color-success">
            <CheckCircle2 size={18} /> Candidate Strengths
          </h3>
          <ul className="details-list mt-md">
            {strengths.map((str, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{str}</li>
            ))}
            {strengths.length === 0 && (
              <li className="text-tertiary text-sm">No significant strengths detected.</li>
            )}
          </ul>
        </div>

        {/* Weaknesses / Improvements */}
        <div className="card glass-card section-card">
          <h3 className="flex items-center gap-xs color-danger">
            <AlertCircle size={18} /> Areas of Improvement
          </h3>
          <ul className="details-list mt-md">
            {weaknesses.map((wk, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{wk}</li>
            ))}
            {weaknesses.length === 0 && (
              <li className="text-success text-sm flex items-center gap-xs">
                <CheckCircle2 size={16} /> All requirements satisfied.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
