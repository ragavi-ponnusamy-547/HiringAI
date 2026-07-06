import { createContext, useContext, useReducer, useCallback } from 'react';

const AppContext = createContext(null);

const initialState = {
  // Recruiter config
  mode: null, // 'recruiter' | 'automated'
  jobRole: '',
  requiredSkills: [],
  difficultyMode: 'mixed',
  selectedRounds: ['communication', 'technical', 'mcq', 'hr'],
  customQuestions: {
    technical: [],
    hr: [],
  },

  // Candidate data
  candidates: JSON.parse(localStorage.getItem('hireai_candidates') || '[]'),
  currentCandidate: null,

  // Current session
  currentSession: null,
  sessionScores: {
    resume: null,
    communication: null,
    technical: null,
    coding: null,
    mcq: null,
    hr: null,
  },
  sessionTranscript: [],

  // Pipeline state
  currentRound: null,
  pipelineComplete: false,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_MODE':
      return { ...state, mode: action.payload };

    case 'SET_JOB_CONFIG':
      return {
        ...state,
        jobRole: action.payload.jobRole,
        requiredSkills: action.payload.requiredSkills,
        difficultyMode: action.payload.difficultyMode || 'mixed',
        selectedRounds: action.payload.selectedRounds || state.selectedRounds,
        customQuestions: action.payload.customQuestions || state.customQuestions,
      };

    case 'START_SESSION':
      return {
        ...state,
        currentSession: {
          id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
          startTime: new Date().toISOString(),
          candidateName: action.payload?.name || 'Unknown',
        },
        sessionScores: {
          resume: null,
          communication: null,
          technical: null,
          coding: null,
          mcq: null,
          hr: null,
        },
        sessionTranscript: [],
        currentRound: 'resume',
        pipelineComplete: false,
      };

    case 'SET_RESUME_DATA':
      return {
        ...state,
        currentSession: {
          ...state.currentSession,
          resumeData: action.payload,
          candidateName: action.payload.name || state.currentSession?.candidateName,
        },
      };

    case 'SET_SCORE':
      return {
        ...state,
        sessionScores: {
          ...state.sessionScores,
          [action.payload.round]: action.payload.score,
        },
      };

    case 'ADD_TRANSCRIPT':
      return {
        ...state,
        sessionTranscript: [
          ...state.sessionTranscript,
          { ...action.payload, timestamp: new Date().toISOString() },
        ],
      };

    case 'SET_CURRENT_ROUND':
      return { ...state, currentRound: action.payload };

    case 'COMPLETE_PIPELINE': {
      const finalScore = calculateFinalScore(state.sessionScores);
      const candidate = {
        id: state.currentSession.id,
        name: state.currentSession.candidateName,
        jobRole: state.jobRole,
        date: new Date().toISOString(),
        resumeData: state.currentSession.resumeData,
        scores: { ...state.sessionScores },
        finalScore,
        recommendation: getRecommendation(finalScore),
        transcript: state.sessionTranscript,
        roundDetails: action.payload?.roundDetails || {},
      };

      const updatedCandidates = [candidate, ...state.candidates];
      localStorage.setItem('hireai_candidates', JSON.stringify(updatedCandidates));

      return {
        ...state,
        pipelineComplete: true,
        candidates: updatedCandidates,
        currentCandidate: candidate,
      };
    }

    case 'LOAD_CANDIDATE':
      return { ...state, currentCandidate: action.payload };

    case 'CLEAR_CANDIDATES': {
      localStorage.removeItem('hireai_candidates');
      return { ...state, candidates: [], currentCandidate: null };
    }

    case 'RESET_SESSION':
      return {
        ...state,
        currentSession: null,
        sessionScores: initialState.sessionScores,
        sessionTranscript: [],
        currentRound: null,
        pipelineComplete: false,
      };

    default:
      return state;
  }
}

function calculateFinalScore(scores) {
  const weights = {
    resume: 0.15,
    communication: 0.15,
    technical: 0.25,
    coding: 0.25,
    mcq: 0.10,
    hr: 0.10,
  };

  let totalWeight = 0;
  let weightedSum = 0;

  for (const [key, weight] of Object.entries(weights)) {
    if (scores[key] !== null && scores[key] !== undefined) {
      weightedSum += scores[key] * weight;
      totalWeight += weight;
    }
  }

  return totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
}

function getRecommendation(score) {
  if (score >= 75) return 'Strong Match';
  if (score >= 50) return 'Moderate Match';
  return 'Weak Match';
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const setMode = useCallback((mode) => dispatch({ type: 'SET_MODE', payload: mode }), []);
  const setJobConfig = useCallback((config) => dispatch({ type: 'SET_JOB_CONFIG', payload: config }), []);
  const startSession = useCallback((data) => dispatch({ type: 'START_SESSION', payload: data }), []);
  const setResumeData = useCallback((data) => dispatch({ type: 'SET_RESUME_DATA', payload: data }), []);
  const setScore = useCallback((round, score) => dispatch({ type: 'SET_SCORE', payload: { round, score } }), []);
  const addTranscript = useCallback((entry) => dispatch({ type: 'ADD_TRANSCRIPT', payload: entry }), []);
  const setCurrentRound = useCallback((round) => dispatch({ type: 'SET_CURRENT_ROUND', payload: round }), []);
  const completePipeline = useCallback((data) => dispatch({ type: 'COMPLETE_PIPELINE', payload: data }), []);
  const loadCandidate = useCallback((candidate) => dispatch({ type: 'LOAD_CANDIDATE', payload: candidate }), []);
  const clearCandidates = useCallback(() => dispatch({ type: 'CLEAR_CANDIDATES' }), []);
  const resetSession = useCallback(() => dispatch({ type: 'RESET_SESSION' }), []);

  const value = {
    ...state,
    dispatch,
    setMode,
    setJobConfig,
    startSession,
    setResumeData,
    setScore,
    addTranscript,
    setCurrentRound,
    completePipeline,
    loadCandidate,
    clearCandidates,
    resetSession,
    calculateFinalScore,
    getRecommendation,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export default AppContext;
