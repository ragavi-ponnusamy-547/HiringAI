import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { technicalQuestions } from '../../data/technicalQuestions.js';
import { evaluateTechnical } from '../../lib/evaluator.js';
import { Brain, ArrowRight, CheckCircle2, Volume2, Shield } from 'lucide-react';
import './technical.css';

export default function TechnicalRound() {
  const { setScore, addTranscript, difficultyMode, customQuestions, setCurrentRound } = useApp();
  const navigate = useNavigate();

  // Pick question based on difficulty mode
  const [difficulty, setDifficulty] = useState(() => {
    return difficultyMode === 'mixed' ? 'medium' : difficultyMode;
  });

  const [questionIndex, setQuestionIndex] = useState(0);
  const [scoreSum, setScoreSum] = useState(0);
  const [answersCount, setAnswersCount] = useState(0);

  const [currentQuestion] = useState(() => {
    // If recruiter provided custom questions, prioritize them
    if (customQuestions?.technical?.length > 0) {
      return customQuestions.technical[0];
    }
    // Pick first matching difficulty question
    const pool = technicalQuestions[difficulty] || technicalQuestions.medium;
    const randIdx = Math.floor(Math.random() * pool.length);
    return pool[randIdx];
  });

  const [response, setResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!response.trim()) return;

    setIsSubmitting(true);

    // Evaluate response
    const evaluation = evaluateTechnical(response, currentQuestion.expectedKeywords);
    
    setResult(evaluation);
    const newScoreSum = scoreSum + evaluation.score;
    const newAnswersCount = answersCount + 1;
    
    setScoreSum(newScoreSum);
    setAnswersCount(newAnswersCount);

    // Update global context technical score (average)
    setScore('technical', Math.round(newScoreSum / newAnswersCount));

    // Save transcript
    addTranscript({
      round: 'technical',
      type: 'chat',
      title: 'Technical conceptual question evaluation',
      question: currentQuestion.question,
      answer: response,
      score: evaluation.score,
      evaluation,
    });

    setIsSubmitting(false);
  };

  const handleNextStep = () => {
    // Navigate directly to coding round
    setCurrentRound('coding');
    navigate('/coding');
  };

  return (
    <div className="technical-round-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">Technical Concept Interview</h1>
          <p className="text-secondary">Conceptual assessment of fundamental programming knowledge and architectures.</p>
        </div>
        <div className="difficulty-badge">
          <span className="text-xs text-secondary font-bold uppercase tracking-wider mr-xs">Round Difficulty:</span>
          <span className={`badge ${difficulty === 'easy' ? 'badge-info' : difficulty === 'medium' ? 'badge-warning' : 'badge-danger'}`}>
            {difficulty}
          </span>
        </div>
      </div>

      {!result ? (
        <div className="card glass-card assessment-panel mt-xl">
          <div className="question-box p-lg">
            <span className="badge badge-primary mb-sm">Conceptual Question</span>
            <h2>{currentQuestion.question}</h2>
          </div>

          <form onSubmit={handleSubmit} className="response-form mt-lg">
            <div className="input-group">
              <label className="input-label">Detailed Explanation</label>
              <textarea 
                className="textarea-field focus" 
                rows="8"
                placeholder="Write your explanation here. Mention key details, workflows, implementation techniques, and why they are important..."
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="flex justify-between items-center mt-md">
              <span className="text-xs text-tertiary">
                Keywords mapping and concept completeness determine evaluation score.
              </span>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting || !response.trim()}
              >
                Submit Concept Answer
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card glass-card evaluation-panel mt-xl animate-scaleIn">
          <div className="score-summary flex items-center gap-xl p-lg">
            <div className="circular-progress-wrapper">
              <div className="score-value gradient-text">{result.score}%</div>
              <span className="text-secondary text-xs font-bold uppercase tracking-wider">Concept Score</span>
            </div>
            <div className="feedback-summary">
              <h3>Answer Scored</h3>
              <p className="text-secondary mt-xs">{result.feedback}</p>
              <div className="flex gap-md mt-md text-xs text-secondary">
                <span>Words: <strong>{result.wordCount}</strong></span>
                <span>Keywords matched: <strong>{result.matchedKeywords.length}/{currentQuestion.expectedKeywords.length}</strong></span>
              </div>
            </div>
          </div>

          <hr className="setup-divider" />

          <div className="evaluation-details grid p-lg">
            <div>
              <h4>Matched Keywords</h4>
              <div className="skills-list flex flex-wrap gap-xs mt-sm">
                {result.matchedKeywords.map(kw => (
                  <span key={kw} className="badge badge-success lowercase">{kw}</span>
                ))}
                {result.matchedKeywords.length === 0 && <span className="text-tertiary text-xs">None</span>}
              </div>
            </div>

            <div>
              <h4>Unmatched Concepts</h4>
              <div className="skills-list flex flex-wrap gap-xs mt-sm">
                {result.missedKeywords.map(kw => (
                  <span key={kw} className="badge badge-danger lowercase">{kw}</span>
                ))}
                {result.missedKeywords.length === 0 && <span className="text-success text-xs">All covered!</span>}
              </div>
            </div>
          </div>

          {currentQuestion.followUp && (
            <div className="followup-box card mt-md">
              <span className="text-xs font-bold text-secondary uppercase tracking-wider">Follow-up Tip</span>
              <p className="text-sm mt-xs">{currentQuestion.followUp}</p>
            </div>
          )}

          <div className="actions mt-lg flex justify-end">
            <button onClick={handleNextStep} className="btn btn-primary">
              Proceed to Coding Round <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
