import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { behavioralQuestions } from '../../data/behavioralQuestions.js';
import { evaluateHR } from '../../lib/evaluator.js';
import { Users, ArrowRight, Award, AlertCircle, HelpCircle } from 'lucide-react';
import './hr.css';

export default function HRRound() {
  const { setScore, addTranscript, customQuestions, completePipeline } = useApp();
  const navigate = useNavigate();

  // Pick exactly 3 random behavioral questions
  const [questions] = useState(() => {
    // If recruiter has custom HR questions, prioritize them
    if (customQuestions?.hr?.length > 0) {
      return [...customQuestions.hr, ...behavioralQuestions.slice(0, 3)].slice(0, 3);
    }
    const shuffled = [...behavioralQuestions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [currentText, setCurrentText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [report, setReport] = useState(null);

  const handleNext = () => {
    if (!currentText.trim()) return;

    const currentQ = questions[currentIndex];
    const newAnswers = {
      ...answers,
      [currentQ.id]: currentText
    };
    setAnswers(newAnswers);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setCurrentText(answers[questions[currentIndex + 1].id] || '');
    } else {
      // End of questions - evaluate all answers
      let hrScoreSum = 0;
      const questionEvals = [];

      questions.forEach(q => {
        const textAns = newAnswers[q.id];
        const evaluation = evaluateHR(q.question, textAns, q.starKeywords);
        hrScoreSum += evaluation.score;
        questionEvals.push({
          question: q.question,
          answer: textAns,
          evaluation
        });
      });

      const finalHRScore = Math.round(hrScoreSum / questions.length);
      setScore('hr', finalHRScore);

      const finalReport = {
        score: finalHRScore,
        evaluations: questionEvals,
        strengths: [...new Set(questionEvals.flatMap(qe => qe.evaluation.strengths))],
        concerns: [...new Set(questionEvals.flatMap(qe => qe.evaluation.concerns))]
      };

      setReport(finalReport);
      
      // Save logs
      addTranscript({
        round: 'hr',
        type: 'evaluation',
        title: 'HR Interview completed',
        score: finalHRScore,
        data: finalReport
      });

      // Mark pipeline complete
      completePipeline({ roundDetails: { hrDetails: finalReport } });

      setIsSubmitted(true);
    }
  };

  const wordCount = currentText.trim().split(/\s+/).filter(Boolean).length;
  const currentQuestion = questions[currentIndex];

  return (
    <div className="hr-round-container animate-fadeIn">
      <div className="setup-header">
        <h1 className="gradient-text">HR Behavioral Interview</h1>
        <p className="text-secondary">Assess key leadership attributes, teamwork alignment, and behavioral problem solving.</p>
      </div>

      {!isSubmitted ? (
        <div className="card glass-card assessment-panel mt-xl">
          <div className="question-box p-lg flex justify-between items-start">
            <div className="flex-1">
              <span className="badge badge-success mb-sm">Behavioral Question {currentIndex + 1}/{questions.length}</span>
              <h2>{currentQuestion.question}</h2>
            </div>
            <div className="star-tip-box p-sm bg-tertiary border-radius-sm text-xs max-w-xs ml-md">
              <span className="font-bold flex items-center gap-xs"><HelpCircle size={12} /> STAR Method Tip</span>
              <p className="text-secondary mt-xs">Structure your response explaining the Situation, the Task at hand, the specific Action you performed, and the final Result outcome.</p>
            </div>
          </div>

          <div className="response-form mt-lg">
            <div className="input-group">
              <div className="flex justify-between items-center mb-xs">
                <label className="input-label mb-none">Your Response</label>
                <span className={`word-indicator text-xs ${wordCount < 40 ? 'color-warning' : 'color-success'}`}>
                  {wordCount} words (Recommended: 60+)
                </span>
              </div>
              <textarea 
                className="textarea-field focus" 
                rows="8"
                placeholder="Give details about what happened, what role you played, actions you took, and what you achieved..."
                value={currentText}
                onChange={(e) => setCurrentText(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end mt-md">
              <button 
                onClick={handleNext}
                className="btn btn-primary"
                disabled={!currentText.trim()}
              >
                {currentIndex < questions.length - 1 ? 'Save & Next Question' : 'Finish HR Interview'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card glass-card evaluation-panel mt-xl animate-scaleIn">
          <div className="score-summary flex items-center gap-xl p-lg">
            <div className="circular-progress-wrapper">
              <div className="score-value gradient-text">{report.score}%</div>
              <span className="text-secondary text-xs font-bold uppercase tracking-wider">HR Fit Score</span>
            </div>
            <div className="feedback-summary">
              <h3>Behavioral Assessment Completed</h3>
              <p className="text-secondary mt-xs">Completed behavioral fit checks successfully. Report compiled in pipeline output logs.</p>
              <span className="badge badge-success mt-sm">Success Match</span>
            </div>
          </div>

          <hr className="setup-divider" />

          <div className="evaluation-details grid p-lg">
            <div>
              <h4>Key Behavioral Strengths</h4>
              <ul className="details-list mt-sm">
                {report.strengths.map((str, idx) => (
                  <li key={idx} className="details-item text-sm text-secondary">{str}</li>
                ))}
                {report.strengths.length === 0 && (
                  <li className="text-tertiary text-sm">None detected.</li>
                )}
              </ul>
            </div>

            <div>
              <h4>Areas of Concern</h4>
              <ul className="details-list mt-sm">
                {report.concerns.map((con, idx) => (
                  <li key={idx} className="details-item text-sm text-secondary">{con}</li>
                ))}
                {report.concerns.length === 0 && (
                  <li className="text-success text-sm flex items-center gap-xs">No concerns detected.</li>
                )}
              </ul>
            </div>
          </div>

          <div className="actions mt-lg flex justify-end">
            <button onClick={() => navigate('/report')} className="btn btn-primary btn-lg">
              Proceed to Final Score Report <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
