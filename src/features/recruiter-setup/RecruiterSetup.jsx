import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { Settings, Play, Info, AlertTriangle, CheckSquare, Square, X, Plus } from 'lucide-react';
import { roleSkillMap } from '../../data/skillSynonyms.js';
import './recruiter-setup.css';

export default function RecruiterSetup() {
  const { setMode, setJobConfig, startSession, resetSession } = useApp();
  const navigate = useNavigate();

  const [setupMode, setSetupMode] = useState('recruiter'); // 'recruiter' | 'automated'
  const [jobRole, setJobRole] = useState('');
  const [requiredSkills, setRequiredSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [difficultyMode, setDifficultyMode] = useState('mixed');
  const [selectedRounds, setSelectedRounds] = useState(['communication', 'technical', 'mcq', 'hr']);
  
  // Custom questions state
  const [customTechQuestion, setCustomTechQuestion] = useState('');
  const [customTechKeywords, setCustomTechKeywords] = useState('');
  const [customTechQuestionsList, setCustomTechQuestionsList] = useState([]);
  
  const [customHRQuestion, setCustomHRQuestion] = useState('');
  const [customHRQuestionsList, setCustomHRQuestionsList] = useState([]);

  // Auto-populate skills based on role selection
  const handleRoleChange = (e) => {
    const role = e.target.value;
    setJobRole(role);
    const lowerRole = role.toLowerCase();
    if (roleSkillMap[lowerRole]) {
      setRequiredSkills(roleSkillMap[lowerRole]);
    } else {
      setRequiredSkills([]);
    }
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (newSkill.trim() && !requiredSkills.includes(newSkill.trim().toLowerCase())) {
      setRequiredSkills([...requiredSkills, newSkill.trim().toLowerCase()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skillToRemove));
  };

  const handleToggleRound = (round) => {
    if (selectedRounds.includes(round)) {
      if (selectedRounds.length > 1) {
        setSelectedRounds(selectedRounds.filter(r => r !== round));
      }
    } else {
      setSelectedRounds([...selectedRounds, round]);
    }
  };

  const handleAddCustomTech = (e) => {
    e.preventDefault();
    if (customTechQuestion.trim()) {
      const keywords = customTechKeywords
        .split(',')
        .map(k => k.trim().toLowerCase())
        .filter(Boolean);
      
      setCustomTechQuestionsList([
        ...customTechQuestionsList,
        {
          id: `ct-${Date.now()}`,
          question: customTechQuestion.trim(),
          topic: 'custom',
          expectedKeywords: keywords.length > 0 ? keywords : ['custom'],
          followUp: 'Could you expand on this answer?'
        }
      ]);
      setCustomTechQuestion('');
      setCustomTechKeywords('');
    }
  };

  const handleAddCustomHR = (e) => {
    e.preventDefault();
    if (customHRQuestion.trim()) {
      setCustomHRQuestionsList([
        ...customHRQuestionsList,
        {
          id: `ch-${Date.now()}`,
          question: customHRQuestion.trim(),
          category: 'custom',
          starKeywords: {
            situation: ['situation', 'background', 'context'],
            task: ['task', 'role', 'needed'],
            action: ['i did', 'action', 'solved', 'handled'],
            result: ['result', 'outcome', 'learned']
          }
        }
      ]);
      setCustomHRQuestion('');
    }
  };

  const handleLaunch = () => {
    if (!jobRole.trim()) return;

    resetSession();
    setMode(setupMode);

    let configSkills = requiredSkills;
    let configRounds = selectedRounds;
    let configDifficulty = difficultyMode;

    if (setupMode === 'automated') {
      const lowerRole = jobRole.toLowerCase();
      configSkills = roleSkillMap[lowerRole] || ['javascript', 'sql', 'git', 'rest api'];
      configRounds = ['communication', 'technical', 'mcq', 'hr'];
      configDifficulty = 'mixed';
    }

    setJobConfig({
      jobRole,
      requiredSkills: configSkills,
      difficultyMode: configDifficulty,
      selectedRounds: configRounds,
      customQuestions: {
        technical: customTechQuestionsList,
        hr: customHRQuestionsList,
      }
    });

    startSession({ name: 'Candidate' });
    navigate('/resume-upload');
  };

  return (
    <div className="recruiter-setup-container animate-fadeIn">
      <div className="setup-header text-center">
        <h1 className="gradient-text">Configure Recruitment Pipeline</h1>
        <p className="text-secondary">Set up job details, customize rounds, and define specific criteria for evaluation.</p>
      </div>

      <div className="setup-mode-selector grid">
        <div 
          className={`mode-card glass-card ${setupMode === 'recruiter' ? 'active' : ''}`}
          onClick={() => setSetupMode('recruiter')}
        >
          <div className="mode-badge badge badge-primary">A</div>
          <h2>Recruiter-Controlled Mode</h2>
          <p>Full control over required skills, selected evaluation rounds, difficulty parameters, and custom interview questions.</p>
        </div>

        <div 
          className={`mode-card glass-card ${setupMode === 'automated' ? 'active' : ''}`}
          onClick={() => setSetupMode('automated')}
        >
          <div className="mode-badge badge badge-info">B</div>
          <h2>Fully Automated Mode</h2>
          <p>Enter job role only. The platform automatically configures skills, adaptive difficulties, MCQs, and HR questions.</p>
        </div>
      </div>

      <div className="setup-form-panel card glass-card mt-lg">
        <div className="form-section">
          <h3>Job Details</h3>
          <div className="input-group mt-md">
            <label className="input-label">Select Job Role or Enter Custom</label>
            <input 
              type="text" 
              className="input-field" 
              placeholder="e.g. Frontend Developer, Data Scientist..."
              value={jobRole}
              onChange={handleRoleChange}
              list="common-roles"
              required
            />
            <datalist id="common-roles">
              {Object.keys(roleSkillMap).map(role => (
                <option key={role} value={role.replace(/\b\w/g, c => c.toUpperCase())} />
              ))}
            </datalist>
          </div>
        </div>

        {setupMode === 'recruiter' && (
          <>
            <hr className="setup-divider" />
            
            <div className="form-section">
              <h3>Skills & Criteria Selection</h3>
              <p className="text-secondary text-sm">Select required skills. These are used for resume scoring and dynamic question selection.</p>
              
              <form onSubmit={handleAddSkill} className="flex gap-sm mt-md">
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Add custom skill..." 
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary">
                  <Plus size={16} /> Add
                </button>
              </form>

              <div className="skills-tags-container mt-md flex flex-wrap gap-sm">
                {requiredSkills.map(skill => (
                  <span key={skill} className="tag">
                    {skill}
                    <button className="tag-remove" onClick={() => handleRemoveSkill(skill)}><X size={10} /></button>
                  </span>
                ))}
                {requiredSkills.length === 0 && (
                  <span className="text-tertiary text-sm">No skills specified yet.</span>
                )}
              </div>
            </div>

            <hr className="setup-divider" />

            <div className="form-section">
              <h3>Difficulty Level</h3>
              <div className="flex gap-md mt-md">
                {['easy', 'medium', 'hard', 'mixed'].map(diff => (
                  <label key={diff} className="checkbox-group capitalize">
                    <input 
                      type="radio" 
                      name="difficulty" 
                      checked={difficultyMode === diff}
                      onChange={() => setDifficultyMode(diff)}
                      style={{ cursor: 'pointer' }}
                    />
                    <span>{diff}</span>
                  </label>
                ))}
              </div>
            </div>

            <hr className="setup-divider" />

            <div className="form-section">
              <h3>Evaluation Rounds</h3>
              <p className="text-secondary text-sm">Select which assessments to include in this candidate interview pipeline.</p>
              <div className="rounds-selector-grid grid mt-md">
                {[
                  { id: 'communication', title: 'Communication Assessment', desc: 'Clarity, structural and descriptive score evaluation' },
                  { id: 'technical', title: 'Technical Interview', desc: 'Conceptual questions + Adaptive Coding sandbox assessment' },
                  { id: 'mcq', title: 'MCQ / Aptitude Assessment', desc: 'Logical, quantitative, and English comprehension assessment' },
                  { id: 'hr', title: 'HR Behavioral Interview', desc: 'Assess teamwork, leadership, failure resolution, and culture fit' }
                ].map(round => {
                  const isChecked = selectedRounds.includes(round.id);
                  return (
                    <div 
                      key={round.id} 
                      className={`round-selection-card card ${isChecked ? 'selected' : ''}`}
                      onClick={() => handleToggleRound(round.id)}
                    >
                      <div className="round-checkbox">
                        {isChecked ? <CheckSquare size={20} className="color-primary" /> : <Square size={20} />}
                      </div>
                      <div className="round-info">
                        <h4>{round.title}</h4>
                        <p>{round.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <hr className="setup-divider" />

            <div className="form-section">
              <h3>Custom Interview Questions (Optional)</h3>
              
              <div className="custom-question-block mt-md">
                <h4>Custom Technical Questions</h4>
                <form onSubmit={handleAddCustomTech} className="flex flex-col gap-sm mt-sm">
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Enter custom technical question..."
                    value={customTechQuestion}
                    onChange={(e) => setCustomTechQuestion(e.target.value)}
                  />
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Expected keywords (comma separated, e.g. closure, hoisting, scope)"
                    value={customTechKeywords}
                    onChange={(e) => setCustomTechKeywords(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary self-start btn-sm">Add Technical Question</button>
                </form>
                {customTechQuestionsList.length > 0 && (
                  <ul className="custom-questions-list mt-sm">
                    {customTechQuestionsList.map((q, idx) => (
                      <li key={q.id} className="flex justify-between items-center text-sm text-secondary">
                        <span>{idx + 1}. {q.question} <small>({q.expectedKeywords.join(', ')})</small></span>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setCustomTechQuestionsList(customTechQuestionsList.filter(item => item.id !== q.id))}>
                          <X size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="custom-question-block mt-lg">
                <h4>Custom HR / Behavioral Questions</h4>
                <form onSubmit={handleAddCustomHR} className="flex flex-col gap-sm mt-sm">
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="Enter custom behavioral question..."
                    value={customHRQuestion}
                    onChange={(e) => setCustomHRQuestion(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary self-start btn-sm">Add HR Question</button>
                </form>
                {customHRQuestionsList.length > 0 && (
                  <ul className="custom-questions-list mt-sm">
                    {customHRQuestionsList.map((q, idx) => (
                      <li key={q.id} className="flex justify-between items-center text-sm text-secondary">
                        <span>{idx + 1}. {q.question}</span>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setCustomHRQuestionsList(customHRQuestionsList.filter(item => item.id !== q.id))}>
                          <X size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}

        <div className="setup-actions mt-xl flex justify-between items-center">
          <div className="info-warning flex items-center gap-sm text-tertiary text-sm">
            <Info size={16} />
            <span>Launch will clean any active session and prepare the resume upload phase.</span>
          </div>
          <button 
            className="btn btn-primary btn-lg" 
            onClick={handleLaunch}
            disabled={!jobRole.trim()}
          >
            <Play size={18} /> Launch Pipeline
          </button>
        </div>
      </div>
    </div>
  );
}
