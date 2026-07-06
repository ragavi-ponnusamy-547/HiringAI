import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { mcqQuestions } from '../../data/mcqQuestions.js';
import { ClipboardList, ArrowRight, ArrowLeft, Clock, CheckSquare, AlertTriangle } from 'lucide-react';
import './mcq.css';

export default function MCQRound() {
  const { setScore, addTranscript, selectedRounds, setCurrentRound } = useApp();
  const navigate = useNavigate();

  // Load exactly 5 random questions from each category
  const [questions] = useState(() => {
    const categories = ['english', 'logical', 'quantitative'];
    let selectedList = [];
    categories.forEach(cat => {
      const pool = mcqQuestions[cat];
      const shuffled = [...pool].sort(() => 0.5 - Math.random());
      selectedList = [...selectedList, ...shuffled.slice(0, 5)];
    });
    return selectedList;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeLeft, setTimeLeft] = useState(20 * 60); // 20 minutes
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [mcqReport, setMcqReport] = useState(null);

  // Timer loop
  useEffect(() => {
    if (isSubmitted || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  // Auto-submit on timeout
  useEffect(() => {
    if (timeLeft <= 0 && !isSubmitted) {
      handleFinalSubmit();
    }
  }, [timeLeft]);

  const handleSelectOption = (qId, optionIdx) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [qId]: optionIdx
    });
  };

  const handleToggleFlag = (index) => {
    setFlagged({
      ...flagged,
      [index]: !flagged[index]
    });
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const handleFinalSubmit = () => {
    let scoreCount = 0;
    const topicBreakdown = {
      english: { correct: 0, total: 5 },
      logical: { correct: 0, total: 5 },
      quantitative: { correct: 0, total: 5 }
    };

    questions.forEach(q => {
      const category = q.id.startsWith('e') ? 'english' : q.id.startsWith('l') ? 'logical' : 'quantitative';
      const candidateAns = selectedAnswers[q.id];
      if (candidateAns === q.answer) {
        scoreCount++;
        topicBreakdown[category].correct++;
      }
    });

    const calculatedScore = Math.round((scoreCount / questions.length) * 100);
    
    setScore('mcq', calculatedScore);
    
    const reportData = {
      score: calculatedScore,
      correctCount: scoreCount,
      totalCount: questions.length,
      topicBreakdown,
      timeTaken: 20 * 60 - timeLeft
    };

    setMcqReport(reportData);
    
    addTranscript({
      round: 'mcq',
      type: 'evaluation',
      title: 'MCQ Assessment completed',
      score: calculatedScore,
      data: reportData
    });

    setIsSubmitted(true);
  };

  const handleNextStep = () => {
    if (selectedRounds.includes('hr')) {
      setCurrentRound('hr');
      navigate('/hr');
    } else {
      navigate('/report');
    }
  };

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="mcq-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">MCQ / Aptitude Assessment</h1>
          <p className="text-secondary">Evaluate English ability, Logical reasoning, and Quantitative aptitude.</p>
        </div>
        <div className="timer-wrapper flex items-center gap-sm">
          <Clock size={18} className="text-secondary" />
          <span className="font-mono font-bold text-lg">{formatTime(timeLeft)}</span>
        </div>
      </div>

      {!isSubmitted ? (
        <div className="mcq-workspace grid mt-xl">
          {/* Navigation Sidebar */}
          <div className="card glass-card nav-sidebar flex flex-col justify-between">
            <div>
              <h3>Questions Map</h3>
              <div className="question-grid-nav mt-md grid">
                {questions.map((q, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isCurrent = idx === currentIndex;
                  const isFlagged = flagged[idx];
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`grid-nav-btn ${isCurrent ? 'current' : ''} ${isAnswered ? 'answered' : ''} ${isFlagged ? 'flagged' : ''}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sidebar-footer border-top-primary pt-md mt-md">
              <div className="flex justify-between text-xs text-secondary mb-sm">
                <span>Progress</span>
                <span>{answeredCount}/{questions.length} Answered</span>
              </div>
              <button 
                onClick={handleFinalSubmit} 
                className="btn btn-primary w-full"
              >
                Submit Assessment
              </button>
            </div>
          </div>

          {/* Core Question Card */}
          <div className="card glass-card question-pane flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-md">
                <span className="badge badge-primary uppercase tracking-wide">
                  Category: {currentQuestion.id.startsWith('e') ? 'English Ability' : currentQuestion.id.startsWith('l') ? 'Logical Reasoning' : 'Quantitative Aptitude'}
                </span>
                <button 
                  onClick={() => handleToggleFlag(currentIndex)}
                  className={`btn btn-secondary btn-sm ${flagged[currentIndex] ? 'btn-danger' : ''}`}
                >
                  {flagged[currentIndex] ? 'Unflag Question' : 'Flag Question'}
                </button>
              </div>

              <h2 className="mcq-question-text">
                {currentIndex + 1}. {currentQuestion.question}
              </h2>

              <div className="mcq-options-list flex flex-col gap-sm mt-lg">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedAnswers[currentQuestion.id] === idx;
                  return (
                    <div 
                      key={idx} 
                      onClick={() => handleSelectOption(currentQuestion.id, idx)}
                      className={`option-item card ${isSelected ? 'selected' : ''}`}
                    >
                      <div className="option-radio">
                        <div className={`radio-dot ${isSelected ? 'active' : ''}`} />
                      </div>
                      <span className="text-sm">{option}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Navigation buttons */}
            <div className="action-buttons flex justify-between border-top-primary pt-md mt-lg">
              <button 
                disabled={currentIndex === 0} 
                onClick={() => setCurrentIndex(currentIndex - 1)} 
                className="btn btn-secondary"
              >
                <ArrowLeft size={16} /> Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button 
                  onClick={() => setCurrentIndex(currentIndex + 1)} 
                  className="btn btn-secondary"
                >
                  Next <ArrowRight size={16} />
                </button>
              ) : (
                <button 
                  onClick={handleFinalSubmit} 
                  className="btn btn-primary"
                >
                  Submit Assessment
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card glass-card evaluation-panel mt-xl animate-scaleIn">
          <div className="score-summary flex items-center gap-xl p-lg">
            <div className="circular-progress-wrapper">
              <div className="score-value gradient-text">{mcqReport.score}%</div>
              <span className="text-secondary text-xs font-bold uppercase tracking-wider">Aptitude Score</span>
            </div>
            <div className="feedback-summary">
              <h3>Aptitude Assessment Completed</h3>
              <p className="text-secondary mt-xs">Successfully answered {mcqReport.correctCount} out of {mcqReport.totalCount} questions.</p>
              <span className="badge badge-success mt-sm">Report Saved</span>
            </div>
          </div>

          <hr className="setup-divider" />

          <div className="evaluation-details grid p-lg">
            <div>
              <h4>Category Breakdown</h4>
              <div className="breakdown-bars mt-sm flex flex-col gap-sm">
                {[
                  { label: 'English Ability', score: mcqReport.topicBreakdown.english.correct, total: 5 },
                  { label: 'Logical Reasoning', score: mcqReport.topicBreakdown.logical.correct, total: 5 },
                  { label: 'Quantitative Aptitude', score: mcqReport.topicBreakdown.quantitative.correct, total: 5 },
                ].map(item => (
                  <div key={item.label} className="breakdown-bar-item">
                    <div className="flex justify-between text-xs mb-xs text-secondary">
                      <span>{item.label}</span>
                      <span>{item.score}/{item.total} Correct</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(item.score / item.total) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center gap-md">
              <div className="p-md bg-tertiary border-radius-md text-sm border-left-success">
                <h4>Evaluation Details</h4>
                <p className="text-secondary mt-xs">Aptitude assessment measures speed and accuracy across standard quantitative, logical, and language comprehensions.</p>
              </div>
            </div>
          </div>

          <div className="actions mt-lg flex justify-end">
            <button onClick={handleNextStep} className="btn btn-primary">
              Continue to HR Interview <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
