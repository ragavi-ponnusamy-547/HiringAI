import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { FileText, ArrowRight, Brain, Award, GraduationCap, Briefcase, CheckCircle2, XCircle } from 'lucide-react';
import './resume.css';

export default function ResumeAnalysis() {
  const { currentSession, selectedRounds, setCurrentRound } = useApp();
  const navigate = useNavigate();

  if (!currentSession?.resumeData) {
    return (
      <div className="empty-state">
        <FileText className="empty-state-icon" />
        <h3>No Resume Data Available</h3>
        <p>Please upload a candidate resume first to generate the screening analysis report.</p>
        <button onClick={() => navigate('/resume-upload')} className="btn btn-primary mt-md">Upload Resume</button>
      </div>
    );
  }

  const { name, email, phone, education, skills, experience, projects, certifications, github, linkedin, analysis } = currentSession.resumeData;

  const handleNextStep = () => {
    // Determine the next round in sequence
    const nextRound = selectedRounds[0]; // first selected round
    if (nextRound) {
      setCurrentRound(nextRound);
      navigate(`/${nextRound}`);
    } else {
      navigate('/report');
    }
  };

  return (
    <div className="resume-analysis-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">Screening Report</h1>
          <p className="text-secondary">Extracted information and requirement alignment evaluation.</p>
        </div>
        <button onClick={handleNextStep} className="btn btn-primary">
          Proceed to Next Round <ArrowRight size={16} />
        </button>
      </div>

      <div className="analysis-grid grid mt-xl">
        {/* Score Card */}
        <div className="card glass-card score-panel flex flex-col justify-between items-center text-center">
          <div>
            <span className="text-xs text-secondary font-bold uppercase tracking-wider">Screening Score</span>
            <div className="score-value gradient-text mt-sm">{analysis.score}/100</div>
            <div className="badge badge-success mt-sm">{analysis.recommendation}</div>
          </div>

          <div className="score-details w-full mt-lg">
            <div className="score-metric flex justify-between text-sm py-xs">
              <span className="text-secondary">Skills Match</span>
              <span>{analysis.matchScore}%</span>
            </div>
            <div className="score-metric flex justify-between text-sm py-xs">
              <span className="text-secondary">Project Relevance</span>
              <span>{analysis.projectRelevance}%</span>
            </div>
            <div className="score-metric flex justify-between text-sm py-xs">
              <span className="text-secondary">Experience Score</span>
              <span>{analysis.experienceScore}%</span>
            </div>
          </div>
        </div>

        {/* Candidate Profile Details */}
        <div className="card glass-card info-panel">
          <div className="profile-header">
            <h2>{name}</h2>
            <p className="text-secondary text-sm">{email} {phone ? `| ${phone}` : ''}</p>
            <div className="links-group flex gap-md mt-sm text-xs">
              {github && <a href={github} target="_blank" rel="noreferrer" className="link-hover">GitHub</a>}
              {linkedin && <a href={linkedin} target="_blank" rel="noreferrer" className="link-hover">LinkedIn</a>}
            </div>
          </div>

          <div className="skills-match-block mt-lg">
            <h3>Required Skill Matching</h3>
            <div className="skills-comparison grid mt-md">
              <div className="skills-column matched-column">
                <span className="column-title flex items-center gap-xs text-xs font-bold color-success">
                  <CheckCircle2 size={14} /> Matched Skills ({analysis.matched.length})
                </span>
                <div className="skills-list flex flex-wrap gap-xs mt-sm">
                  {analysis.matched.map(skill => (
                    <span key={skill} className="badge badge-success capitalize">{skill}</span>
                  ))}
                  {analysis.matched.length === 0 && <span className="text-tertiary text-xs">None</span>}
                </div>
              </div>

              <div className="skills-column missing-column">
                <span className="column-title flex items-center gap-xs text-xs font-bold color-danger">
                  <XCircle size={14} /> Missing Skills ({analysis.missing.length})
                </span>
                <div className="skills-list flex flex-wrap gap-xs mt-sm">
                  {analysis.missing.map(skill => (
                    <span key={skill} className="badge badge-danger capitalize">{skill}</span>
                  ))}
                  {analysis.missing.length === 0 && <span className="text-tertiary text-xs">None</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="resume-details-sections grid mt-lg">
        {/* Experience Section */}
        <div className="card glass-card section-card">
          <h3 className="section-title flex items-center gap-sm">
            <Briefcase size={18} className="color-primary" /> Work History
          </h3>
          <ul className="details-list mt-md">
            {experience && experience.map((exp, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{exp}</li>
            ))}
            {(!experience || experience.length === 0) && (
              <li className="text-tertiary text-sm">No work history detected.</li>
            )}
          </ul>
        </div>

        {/* Projects Section */}
        <div className="card glass-card section-card">
          <h3 className="section-title flex items-center gap-sm">
            <Brain size={18} className="color-primary" /> Key Projects
          </h3>
          <ul className="details-list mt-md">
            {projects && projects.map((proj, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{proj}</li>
            ))}
            {(!projects || projects.length === 0) && (
              <li className="text-tertiary text-sm">No project history detected.</li>
            )}
          </ul>
        </div>

        {/* Education & Certs */}
        <div className="card glass-card section-card">
          <h3 className="section-title flex items-center gap-sm">
            <GraduationCap size={18} className="color-primary" /> Education
          </h3>
          <ul className="details-list mt-md">
            {education && education.map((edu, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{edu}</li>
            ))}
            {(!education || education.length === 0) && (
              <li className="text-tertiary text-sm">No education details detected.</li>
            )}
          </ul>
        </div>

        <div className="card glass-card section-card">
          <h3 className="section-title flex items-center gap-sm">
            <Award size={18} className="color-primary" /> Certifications
          </h3>
          <ul className="details-list mt-md">
            {certifications && certifications.map((cert, idx) => (
              <li key={idx} className="details-item text-sm text-secondary">{cert}</li>
            ))}
            {(!certifications || certifications.length === 0) && (
              <li className="text-tertiary text-sm">No certifications detected.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
