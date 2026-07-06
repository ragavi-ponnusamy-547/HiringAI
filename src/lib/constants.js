export const DIFFICULTY_LEVELS = ['easy', 'medium', 'hard'];

export const ROUND_CONFIG = {
  communication: { label: 'Communication', icon: 'MessageSquare', color: 'var(--accent-secondary)' },
  technical: { label: 'Technical', icon: 'Brain', color: 'var(--accent-primary)' },
  coding: { label: 'Coding', icon: 'Code2', color: 'var(--accent-warning)' },
  mcq: { label: 'MCQ Assessment', icon: 'ClipboardList', color: '#e879f9' },
  hr: { label: 'HR Interview', icon: 'Users', color: 'var(--accent-success)' },
};

export const SCORE_WEIGHTS = {
  resume: 0.15,
  communication: 0.15,
  technical: 0.25,
  coding: 0.25,
  mcq: 0.10,
  hr: 0.10,
};

export const COMMUNICATION_QUESTIONS = [
  'Tell me about a challenging project you worked on recently. What was your role and what did you accomplish?',
  'Describe a complex problem you solved. Walk me through your thought process.',
  'If you were explaining your most recent project to a non-technical person, how would you describe it?',
  'Tell me about a time you had to learn something new quickly for a project. How did you approach it?',
  'Describe a situation where you had to make a difficult technical decision. What factors did you consider?',
  'How would you explain the concept of APIs to someone who has never heard of them?',
  'Tell me about a time you improved a process or system. What was the impact?',
  'Describe your ideal development workflow. Why do you prefer this approach?',
];

export const MCQ_CONFIG = {
  totalQuestions: 15,
  timeLimit: 20 * 60, // 20 minutes in seconds
  topicDistribution: {
    english: 5,
    logical: 5,
    quantitative: 5,
  },
};

export const SCORE_THRESHOLDS = {
  strong: 75,
  moderate: 50,
};

export function getScoreColor(score) {
  if (score >= 75) return 'var(--accent-success)';
  if (score >= 50) return 'var(--accent-warning)';
  return 'var(--accent-danger)';
}

export function getScoreLabel(score) {
  if (score >= 85) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 45) return 'Average';
  if (score >= 30) return 'Below Average';
  return 'Poor';
}

export function getRecommendationColor(rec) {
  switch (rec) {
    case 'Strong Match': return 'var(--accent-success)';
    case 'Moderate Match': return 'var(--accent-warning)';
    case 'Weak Match': return 'var(--accent-danger)';
    default: return 'var(--text-secondary)';
  }
}
