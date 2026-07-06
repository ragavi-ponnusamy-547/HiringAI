import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import { codingChallenges } from '../../data/codingChallenges.js';
import { executeCode } from './CodeSandbox.js';
import CodeEditor from './CodeEditor.jsx';
import { Code2, ArrowRight, Play, Terminal, HelpCircle, Check, X, AlertTriangle } from 'lucide-react';
import './technical.css';

export default function CodingChallenge() {
  const { setScore, addTranscript, difficultyMode, selectedRounds, setCurrentRound, sessionScores } = useApp();
  const navigate = useNavigate();

  // Determine difficulty level dynamically
  // If candidate failed the concept round (< 40), downgrade coding challenge difficulty!
  const [difficulty, setDifficulty] = useState(() => {
    if (difficultyMode !== 'mixed') return difficultyMode;
    const conceptualScore = sessionScores.technical || 50;
    if (conceptualScore < 45) return 'easy';
    if (conceptualScore > 75) return 'hard';
    return 'medium';
  });

  const [challenge] = useState(() => {
    const pool = codingChallenges[difficulty] || codingChallenges.easy;
    const randIdx = Math.floor(Math.random() * pool.length);
    return pool[randIdx];
  });

  const [code, setCode] = useState(challenge.signature);
  const [approach, setApproach] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const handleRunTests = () => {
    try {
      const results = executeCode(code, challenge.testCases, challenge.isClass);
      setTestResults(results);
    } catch (err) {
      console.error(err);
      setTestResults({
        error: err.message || 'Syntax Error',
        passedCount: 0,
        totalCount: challenge.testCases.length,
        results: []
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!approach.trim()) return;

    let passRatio = 0;
    let runResults = testResults;

    // Run tests if not already run
    if (!runResults) {
      try {
        runResults = executeCode(code, challenge.testCases, challenge.isClass);
        setTestResults(runResults);
      } catch (err) {
        runResults = {
          error: err.message,
          passedCount: 0,
          totalCount: challenge.testCases.length,
          results: []
        };
        setTestResults(runResults);
      }
    }

    passRatio = runResults.passRatio || 0;
    const testScore = Math.round(passRatio * 70); // Max 70 points for test cases

    // Evaluate approach explanation (Max 30 points)
    const words = approach.trim().split(/\s+/).length;
    const approachKeywords = ['complexity', 'time', 'space', 'loop', 'hash', 'optimiz', 'pointer', 'recursion', 'n log n', 'o(n)', 'o(1)'];
    const matchedKeywords = approachKeywords.filter(k => approach.toLowerCase().includes(k)).length;
    
    let approachScore = 0;
    if (words >= 40) approachScore += 15;
    else if (words >= 20) approachScore += 10;
    else approachScore += 5;

    approachScore += Math.min(15, matchedKeywords * 4);

    const calculatedCodingScore = Math.min(100, testScore + approachScore);
    setFinalScore(calculatedCodingScore);
    setScore('coding', calculatedCodingScore);

    // Save coding log transcript
    addTranscript({
      round: 'coding',
      type: 'code_execution',
      title: 'Coding Sandbox assessment',
      challengeTitle: challenge.title,
      code,
      approach,
      testCasePassRatio: passRatio,
      score: calculatedCodingScore,
      testResults: runResults,
    });

    setSubmitted(true);
  };

  const handleNextStep = () => {
    const currentIdx = selectedRounds.indexOf('mcq'); // Check next rounds
    if (selectedRounds.includes('mcq')) {
      setCurrentRound('mcq');
      navigate('/mcq');
    } else if (selectedRounds.includes('hr')) {
      setCurrentRound('hr');
      navigate('/hr');
    } else {
      navigate('/report');
    }
  };

  return (
    <div className="coding-challenge-container animate-fadeIn">
      <div className="setup-header flex justify-between items-center">
        <div>
          <h1 className="gradient-text">Coding & Problem Solving Workspace</h1>
          <p className="text-secondary">Implement a correct and optimal solution for the challenge below.</p>
        </div>
        <div className="difficulty-badge">
          <span className="text-xs text-secondary font-bold uppercase tracking-wider mr-xs">Difficulty:</span>
          <span className={`badge ${difficulty === 'easy' ? 'badge-success' : difficulty === 'medium' ? 'badge-warning' : 'badge-danger'}`}>
            {difficulty}
          </span>
        </div>
      </div>

      {!submitted ? (
        <div className="coding-grid grid mt-xl">
          {/* Left Panel: Problem description */}
          <div className="card glass-card problem-panel flex flex-col gap-md">
            <div>
              <span className="badge badge-primary">{challenge.topic}</span>
              <h2 className="mt-sm">{challenge.title}</h2>
            </div>
            
            <div className="problem-description text-sm text-secondary">
              <p>{challenge.description}</p>
            </div>

            <div className="examples-section">
              <h4>Examples</h4>
              {challenge.examples.map((ex, idx) => (
                <div key={idx} className="example-box mt-xs p-sm">
                  <div className="text-xs"><strong>Input:</strong> <code>{ex.input}</code></div>
                  <div className="text-xs mt-xs"><strong>Output:</strong> <code>{ex.output}</code></div>
                  {ex.explanation && <div className="text-xs mt-xs text-secondary"><strong>Explanation:</strong> {ex.explanation}</div>}
                </div>
              ))}
            </div>

            <div className="constraints-section">
              <h4>Constraints</h4>
              <ul className="details-list mt-xs">
                {challenge.constraints.map((c, idx) => (
                  <li key={idx} className="text-xs text-secondary">{c}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Panel: Editor and console outputs */}
          <div className="editor-console-panel flex flex-col gap-md">
            <div className="card glass-card editor-card p-none">
              <CodeEditor value={code} onChange={setCode} />
            </div>

            {/* Test Results Output */}
            <div className="card glass-card console-panel">
              <div className="console-header flex justify-between items-center pb-xs border-bottom-primary">
                <span className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-xs">
                  <Terminal size={14} /> Console Output
                </span>
                <button onClick={handleRunTests} className="btn btn-secondary btn-sm">
                  <Play size={12} /> Run Tests
                </button>
              </div>

              <div className="console-output-area mt-sm">
                {testResults ? (
                  testResults.error ? (
                    <div className="console-error text-sm color-danger p-xs">
                      {testResults.error}
                    </div>
                  ) : (
                    <div className="console-results flex flex-col gap-xs">
                      <div className="test-summary text-xs text-secondary font-bold">
                        Passed {testResults.passedCount}/{testResults.totalCount} Test Cases
                      </div>
                      <div className="test-cases-list mt-xs grid">
                        {testResults.results.map(tc => (
                          <div key={tc.caseNumber} className={`test-case-item p-xs text-xs flex justify-between items-center ${tc.passed ? 'passed' : 'failed'}`}>
                            <span>Test Case {tc.caseNumber}</span>
                            <span className="flex items-center gap-xs">
                              {tc.passed ? <Check size={12} className="color-success" /> : <X size={12} className="color-danger" />}
                              {tc.passed ? 'Passed' : 'Failed'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ) : (
                  <span className="text-xs text-tertiary">Run tests to see execution analysis and logs here.</span>
                )}
              </div>
            </div>

            {/* Submit approach */}
            <div className="card glass-card approach-panel p-md">
              <h4>Explain Your Approach</h4>
              <p className="text-xs text-secondary mt-xs">Walk the recruiter through your logic, time complexity (Big O) awareness, and edge cases handling.</p>
              <textarea 
                className="textarea-field focus mt-sm text-sm"
                rows="3"
                placeholder="Mention Time & Space Complexity, algorithms used, and how edge cases were covered..."
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
              />
              <div className="flex justify-end mt-sm">
                <button 
                  onClick={handleSubmit} 
                  disabled={!approach.trim()} 
                  className="btn btn-primary"
                >
                  Submit Challenge
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card glass-card evaluation-panel mt-xl animate-scaleIn text-center p-xl">
          <div className="circular-progress-wrapper m-auto">
            <div className="score-value gradient-text">{finalScore}%</div>
            <span className="text-secondary text-xs font-bold uppercase tracking-wider">Coding Score</span>
          </div>

          <h2 className="mt-md">Coding Assessment Complete</h2>
          <p className="text-secondary mt-xs max-w-md m-auto">Your solution code has been compiled and run against sandbox test suites successfully.</p>

          <div className="flex justify-center gap-md mt-lg">
            <button onClick={handleNextStep} className="btn btn-primary">
              Continue to Next Round <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
