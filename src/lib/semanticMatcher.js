// Semantic skill matcher - compares candidate skills against job requirements

import { skillSynonyms } from '../data/skillSynonyms.js';

export function matchSkills(candidateSkills, requiredSkills) {
  const normalizedCandidate = candidateSkills.map(s => s.toLowerCase().trim());
  const normalizedRequired = requiredSkills.map(s => s.toLowerCase().trim());

  const matched = [];
  const missing = [];

  for (const required of normalizedRequired) {
    const isMatch = normalizedCandidate.some(candidateSkill =>
      isSemanticMatch(candidateSkill, required)
    );

    if (isMatch) {
      matched.push(required);
    } else {
      missing.push(required);
    }
  }

  const matchScore = normalizedRequired.length > 0
    ? Math.round((matched.length / normalizedRequired.length) * 100)
    : 0;

  return { matched, missing, matchScore };
}

function isSemanticMatch(skill1, skill2) {
  // Direct match
  if (skill1 === skill2) return true;

  // Substring match
  if (skill1.includes(skill2) || skill2.includes(skill1)) return true;

  // Check synonym map
  const synonyms1 = getSynonyms(skill1);
  const synonyms2 = getSynonyms(skill2);

  // Check if skill1 is a synonym of skill2
  if (synonyms2.some(s => s.toLowerCase() === skill1)) return true;
  if (synonyms1.some(s => s.toLowerCase() === skill2)) return true;

  // Check if they share a common synonym group
  for (const [key, values] of Object.entries(skillSynonyms)) {
    const group = [key, ...values].map(s => s.toLowerCase());
    if (group.includes(skill1) && group.includes(skill2)) return true;
    if (group.some(g => g.includes(skill1) || skill1.includes(g)) &&
        group.some(g => g.includes(skill2) || skill2.includes(g))) return true;
  }

  // Levenshtein distance for typos (threshold = 2 for short words)
  if (skill1.length > 3 && skill2.length > 3) {
    const distance = levenshtein(skill1, skill2);
    if (distance <= 2) return true;
  }

  return false;
}

function getSynonyms(skill) {
  const lower = skill.toLowerCase();

  // Check if skill is a key
  if (skillSynonyms[lower]) return skillSynonyms[lower];

  // Check if skill is a value in any group
  for (const [key, values] of Object.entries(skillSynonyms)) {
    if (values.some(v => v.toLowerCase() === lower || v.toLowerCase().includes(lower))) {
      return [key, ...values];
    }
  }

  return [];
}

function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    }
  }

  return dp[a.length][b.length];
}

export function calculateProjectRelevance(projects, requiredSkills) {
  if (!projects || projects.length === 0) return 0;

  const projectText = projects.join(' ').toLowerCase();
  const normalizedRequired = requiredSkills.map(s => s.toLowerCase());

  let relevantCount = 0;
  for (const skill of normalizedRequired) {
    const synonyms = [skill, ...getSynonyms(skill)].map(s => s.toLowerCase());
    if (synonyms.some(s => projectText.includes(s))) {
      relevantCount++;
    }
  }

  return normalizedRequired.length > 0
    ? Math.round((relevantCount / normalizedRequired.length) * 100)
    : 0;
}

export function calculateResumeScore(resumeData, requiredSkills) {
  const { matched, missing, matchScore } = matchSkills(resumeData.skills || [], requiredSkills);
  const projectRelevance = calculateProjectRelevance(resumeData.projects, requiredSkills);

  // Weighted scoring
  const skillWeight = 0.50;
  const projectWeight = 0.20;
  const experienceWeight = 0.15;
  const educationWeight = 0.10;
  const certWeight = 0.05;

  const experienceScore = resumeData.experience?.length > 0 ? Math.min(100, resumeData.experience.length * 15) : 0;
  const educationScore = resumeData.education?.length > 0 ? Math.min(100, resumeData.education.length * 35) : 0;
  const certScore = resumeData.certifications?.length > 0 ? Math.min(100, resumeData.certifications.length * 30) : 0;

  const totalScore = Math.round(
    matchScore * skillWeight +
    projectRelevance * projectWeight +
    experienceScore * experienceWeight +
    educationScore * educationWeight +
    certScore * certWeight
  );

  let recommendation;
  if (totalScore >= 70) recommendation = 'Strong Match';
  else if (totalScore >= 45) recommendation = 'Moderate Match';
  else recommendation = 'Weak Match';

  return {
    score: totalScore,
    matchScore,
    projectRelevance,
    experienceScore,
    educationScore,
    certScore,
    matched,
    missing,
    recommendation,
  };
}
