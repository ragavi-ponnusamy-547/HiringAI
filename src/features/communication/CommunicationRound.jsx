import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { evaluateCommunication } from '../../lib/evaluator.js';
import { COMMUNICATION_QUESTIONS } from '../../lib/constants.js';
import { MessageSquare, ArrowRight, CheckCircle2, Volume2, AlertCircle } from 'lucide-react';
import './communication.css';

export default function CommunicationRound() {
  const { setScore, addTranscript, selectedRounds, setCurrentRound } = useApp();
  const navigate = useNavigate();

  // Get a random question
  const [question] = useState(() => {
    const idx = Math.floor(Math.random() * COMMUNICATION_QUESTIONS.length);
    return COMMUNICATION_QUESTIONS[idx];
  });

  const [response, setResponse] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!response.trim()) return;

    setIsSubmitting(true);
    
    // Evaluate response
    const evaluation = evaluateCommunication(question, response);
    
    setResult(evaluation);
    setScore('communication', evaluation.score);
    
    // Add transcript entry
    addTranscript({
      round: 'communication',
      type: 'chat',
      title: 'Communication assessment feedback',
      question,
      answer: response,
      score: evaluation.score,
      evaluation,
    });
    
    setIsSubmitting(false);
  };

  const handleNextStep = () => {
    // Find index of communication round in selected rounds
    const currentIdx = selectedRounds.indexOf('communication');
    const nextRound = selectedRounds[currentIdx + 1];

    if (nextRound) {
      setCurrentRound(nextRound);
      navigate(`/${nextRound}`);
    } else {
      navigate('/report');
    }
  };

  const wordCount = response.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="communication-container animate-fadeIn">
      <div className="setup-header">
        <h1 className="gradient-text">Communication Assessment</h1>
        <p className="text-secondary font-medium">Evaluate structured expression, reasoning depth, and communication skills.</p>
      </div>

      {!result ? (
        <div className="card glass-card assessment-panel mt-xl">
          <div className="question-box p-lg">
            <span className="badge badge-info mb-sm">Question</span>
            <h2>{question}</h2>
          </div>

          <form onSubmit={handleSubmit} className="response-form mt-lg">
            <div className="input-group">
              <div className="flex justify-between items-center mb-xs">
                <label className="input-label mb-none">Your Response</label>
                <span className={`word-indicator text-xs ${wordCount < 30 ? 'color-warning' : 'color-success'}`}>
                  {wordCount} words (Recommended: 50+)
                </span>
              </div>
              <textarea 
                className="textarea-field focus" 
                rows="8"
                placeholder="Explain in detail. Give context, explain your approach, and conclude with the result..."
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="flex justify-between items-center mt-md">
              <span className="text-xs text-tertiary flex items-center gap-xs">
                <AlertCircle size={14} /> Provide an descriptive structure for a better score.
              </span>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting || !response.trim()}
              >
                Submit Response
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card glass-card evaluation-panel mt-xl animate-scaleIn">
          <div className="score-summary flex items-center gap-xl p-lg">
            <div className="circular-progress-wrapper">
              <div className="score-value gradient-text">{result.score}%</div>
              <span className="text-secondary text-xs font-bold uppercase tracking-wider">Result Score</span>
            </div>
            <div className="feedback-summary">
              <h3>Assessment Completed</h3>
              <p className="text-secondary mt-xs">{result.feedback}</p>
              <div className="flex gap-md mt-md text-xs text-secondary">
                <span>Words: <strong>{result.stats.wordCount}</strong></span>
                <span>Sentences: <strong>{result.stats.sentenceCount}</strong></span>
                <span>Filler Words: <strong>{result.stats.fillerCount}</strong></span>
              </div>
            </div>
          </div>

          <hr className="setup-divider" />

          <div className="evaluation-details grid p-lg">
            <div className="weaknesses-list">
              <h4>Points of Improvement</h4>
              <ul className="details-list mt-sm">
                {result.weaknesses.map((w, idx) => (
                  <li key={idx} className="details-item text-sm text-secondary">{w}</li>
                ))}
                {result.weaknesses.length === 0 && (
                  <li className="text-success text-sm flex items-center gap-xs">
                    <CheckCircle2 size={16} /> Great job! No critical weaknesses detected.
                  </li>
                )}
              </ul>
            </div>

            <div className="metrics-breakdown">
              <h4>Scoring Breakdown</h4>
              <div className="breakdown-bars mt-sm flex flex-col gap-sm">
                {[
                  { label: 'Length Adequacy', score: result.breakdown.length, max: 20 },
                  { label: 'Structure & Flow', score: result.breakdown.structure, max: 20 },
                  { label: 'Relevance to Query', score: result.breakdown.relevance, max: 20 },
                  { label: 'Descriptive Depth', score: result.breakdown.depth, max: 20 },
                  { label: 'Examples & Detail', score: result.breakdown.examples, max: 20 },
                ].map(item => (
                  <div key={item.label} className="breakdown-bar-item">
                    <div className="flex justify-between text-xs mb-xs text-secondary">
                      <span>{item.label}</span>
                      <span>{item.score}/{item.max}</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-bar-fill" 
                        style={{ width: `${(item.score / item.max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="actions mt-lg flex justify-end">
            <button onClick={handleNextStep} className="btn btn-primary">
              Continue to Next Round <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
