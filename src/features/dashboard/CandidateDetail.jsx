import { useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { getScoreColor, getRecommendationColor } from '../../lib/constants.js';
import { ArrowLeft, User, Mail, Phone, Calendar, Code, Terminal, MessageSquare, Briefcase, Award } from 'lucide-react';
import './dashboard.css';

export default function CandidateDetail() {
  const { candidates } = useApp();
  const navigate = useNavigate();
  const { id } = useParams();

  const candidate = candidates.find(c => c.id === id);

  if (!candidate) {
    return (
      <div className="empty-state animate-fadeIn">
        <User className="empty-state-icon" />
        <h3>Candidate Not Found</h3>
        <p>The candidate profile you are looking for does not exist in local records.</p>
        <button onClick={() => navigate('/dashboard')} className="btn btn-primary mt-md">Back to Dashboard</button>
      </div>
    );
  }

  const { name, jobRole, date, scores, finalScore, recommendation, resumeData, transcript } = candidate;

  return (
    <div className="candidate-detail-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary btn-sm">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <div className="recommendation-badge" style={{ color: getRecommendationColor(recommendation), borderColor: getRecommendationColor(recommendation) }}>
          {recommendation}
        </div>
      </div>

      <div className="candidate-header-profile card glass-card mt-md p-xl flex justify-between items-center flex-wrap gap-md">
        <div className="flex items-center gap-md">
          <div className="avatar-wrapper color-primary">
            <User size={32} />
          </div>
          <div>
            <h1>{name}</h1>
            <p className="text-secondary font-medium">{jobRole}</p>
          </div>
        </div>

        <div className="contact-details flex gap-lg text-sm text-secondary flex-wrap">
          {resumeData?.email && (
            <span className="flex items-center gap-xs"><Mail size={14} /> {resumeData.email}</span>
          )}
          {resumeData?.phone && (
            <span className="flex items-center gap-xs"><Phone size={14} /> {resumeData.phone}</span>
          )}
          <span className="flex items-center gap-xs"><Calendar size={14} /> {new Date(date).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Main Grid: Details breakdown */}
      <div className="detail-main-grid grid mt-lg">
        {/* Scores Card */}
        <div className="card glass-card scores-panel p-xl">
          <h2>Round Scores</h2>
          <div className="rounds-list-eval flex flex-col gap-md mt-md">
            {[
              { label: 'Resume Screening', score: scores.resume },
              { label: 'Communication Assessment', score: scores.communication },
              { label: 'Technical Concept Round', score: scores.technical },
              { label: 'Coding Sandbox Round', score: scores.coding },
              { label: 'MCQ Aptitude Round', score: scores.mcq },
              { label: 'HR Behavioral Round', score: scores.hr }
            ].map(round => (
              <div key={round.label} className="round-progress-item">
                <div className="flex justify-between text-xs mb-xs">
                  <span>{round.label}</span>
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

        {/* Skills Matched Panel */}
        <div className="card glass-card skills-panel p-xl">
          <h2>Requirements Matching</h2>
          <div className="skills-comparison grid mt-md">
            <div className="skills-column matched-column">
              <h4 className="text-xs font-bold color-success uppercase tracking-wider mb-sm">Matched Skills</h4>
              <div className="skills-list flex flex-wrap gap-xs">
                {(resumeData?.analysis?.matched || []).map(skill => (
                  <span key={skill} className="badge badge-success capitalize">{skill}</span>
                ))}
                {(resumeData?.analysis?.matched || []).length === 0 && (
                  <span className="text-tertiary text-xs">None</span>
                )}
              </div>
            </div>

            <div className="skills-column missing-column">
              <h4 className="text-xs font-bold color-danger uppercase tracking-wider mb-sm">Missing Skills</h4>
              <div className="skills-list flex flex-wrap gap-xs">
                {(resumeData?.analysis?.missing || []).map(skill => (
                  <span key={skill} className="badge badge-danger capitalize">{skill}</span>
                ))}
                {(resumeData?.analysis?.missing || []).length === 0 && (
                  <span className="text-tertiary text-xs">None</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transcript Log Details Section */}
      <div className="card glass-card transcript-panel mt-lg p-xl">
        <h2>Interview Transcripts Logs</h2>
        <p className="text-secondary text-sm mb-lg">Complete dialog record logs generated during evaluation.</p>

        <div className="transcript-timeline flex flex-col gap-lg mt-md">
          {transcript && transcript.map((entry, idx) => {
            const isCode = entry.round === 'coding';
            const isChat = entry.type === 'chat';
            return (
              <div key={idx} className="timeline-entry card p-md">
                <div className="entry-header flex justify-between items-center border-bottom-primary pb-xs mb-sm">
                  <span className="badge badge-primary uppercase tracking-wider">{entry.round} Assessment</span>
                  <span className="text-xs font-bold" style={{ color: getScoreColor(entry.score) }}>
                    Score: {entry.score}%
                  </span>
                </div>

                {isCode ? (
                  <div className="code-entry-log flex flex-col gap-sm">
                    <div className="log-block text-xs">
                      <strong>Challenge:</strong> {entry.challengeTitle}
                    </div>
                    <div className="log-block">
                      <span className="text-xs text-secondary">Candidate Approach:</span>
                      <p className="text-sm mt-xs italic text-secondary">"{entry.approach}"</p>
                    </div>
                    <div className="log-block code-snippet">
                      <pre className="text-xs p-sm bg-primary border-radius-sm"><code>{entry.code}</code></pre>
                    </div>
                  </div>
                ) : isChat ? (
                  <div className="chat-entry-log flex flex-col gap-sm">
                    <div className="log-block text-sm">
                      <strong>Question:</strong> {entry.question}
                    </div>
                    <div className="log-block">
                      <span className="text-xs text-secondary">Candidate Answer:</span>
                      <p className="text-sm mt-xs text-secondary">"{entry.answer}"</p>
                    </div>
                    {entry.evaluation?.feedback && (
                      <div className="log-block evaluation-block p-sm bg-tertiary border-radius-sm text-xs">
                        <strong>Evaluation Feedback:</strong> {entry.evaluation.feedback}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="eval-entry-log text-sm">
                    <strong>{entry.title}:</strong>
                    <p className="text-secondary mt-xs">{JSON.stringify(entry.data)}</p>
                  </div>
                )}
              </div>
            );
          })}

          {(!transcript || transcript.length === 0) && (
            <span className="text-sm text-tertiary">No transcripts recorded for this candidate profile.</span>
          )}
        </div>
      </div>
    </div>
  );
}
