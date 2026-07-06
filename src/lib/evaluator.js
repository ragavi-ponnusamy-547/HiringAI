// Answer evaluator - scores candidate responses for communication and HR rounds

export function evaluateCommunication(question, answer) {
  if (!answer || answer.trim().length === 0) {
    return { score: 0, feedback: 'No response provided.', breakdown: {} };
  }

  const text = answer.trim();
  const words = text.split(/\s+/);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);

  // 1. Length adequacy (0-20)
  let lengthScore = 0;
  if (words.length >= 100) lengthScore = 20;
  else if (words.length >= 60) lengthScore = 16;
  else if (words.length >= 30) lengthScore = 12;
  else if (words.length >= 15) lengthScore = 8;
  else lengthScore = 4;

  // 2. Structure & organization (0-20)
  const structureIndicators = [
    'first', 'second', 'third', 'finally', 'additionally', 'moreover',
    'in addition', 'furthermore', 'however', 'therefore', 'consequently',
    'in conclusion', 'to begin', 'to start', 'for instance', 'for example',
    'specifically', 'in particular', 'as a result', 'in summary',
  ];
  const structureCount = structureIndicators.filter(ind => text.toLowerCase().includes(ind)).length;
  let structureScore = Math.min(20, structureCount * 5 + (sentences.length >= 3 ? 5 : 0));

  // 3. Relevance to question (0-20)
  const questionWords = question.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  const relevantWords = questionWords.filter(qw => text.toLowerCase().includes(qw));
  let relevanceScore = Math.min(20, Math.round((relevantWords.length / Math.max(questionWords.length, 1)) * 20));

  // 4. Depth of explanation (0-20)
  const depthIndicators = [
    'because', 'reason', 'explain', 'impact', 'result', 'outcome',
    'approach', 'strategy', 'method', 'process', 'challenge', 'solution',
    'learned', 'improved', 'achieved', 'implemented', 'designed', 'developed',
    'analyzed', 'evaluated', 'optimized', 'integrated',
  ];
  const depthCount = depthIndicators.filter(ind => text.toLowerCase().includes(ind)).length;
  let depthScore = Math.min(20, depthCount * 4 + (words.length >= 50 ? 4 : 0));

  // 5. Use of examples (0-20)
  const exampleIndicators = [
    'for example', 'for instance', 'such as', 'like when', 'one time',
    'in my experience', 'i remember', 'we used', 'i built', 'i created',
    'the project', 'at my company', 'at work', 'in my role', 'specifically',
  ];
  const exampleCount = exampleIndicators.filter(ind => text.toLowerCase().includes(ind)).length;
  let exampleScore = Math.min(20, exampleCount * 6 + 2);

  // Filler word detection (penalty)
  const fillerWords = ['um', 'uh', 'like', 'basically', 'actually', 'literally', 'you know', 'i mean', 'kind of', 'sort of'];
  const fillerCount = fillerWords.reduce((count, filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    return count + (text.match(regex) || []).length;
  }, 0);
  const fillerPenalty = Math.min(10, fillerCount * 2);

  const rawScore = lengthScore + structureScore + relevanceScore + depthScore + exampleScore - fillerPenalty;
  const score = Math.max(0, Math.min(100, rawScore));

  // Generate feedback
  const weaknesses = [];
  if (lengthScore < 12) weaknesses.push('Response is too brief — provide more detail');
  if (structureScore < 8) weaknesses.push('Improve answer structure — use transition words');
  if (relevanceScore < 10) weaknesses.push('Address the question more directly');
  if (depthScore < 8) weaknesses.push('Add more depth — explain reasoning and impact');
  if (exampleScore < 8) weaknesses.push('Include specific examples from experience');
  if (fillerCount > 3) weaknesses.push(`Reduce filler words (detected ${fillerCount} instances)`);

  return {
    score,
    feedback: generateFeedback(score),
    weaknesses,
    breakdown: {
      length: lengthScore,
      structure: structureScore,
      relevance: relevanceScore,
      depth: depthScore,
      examples: exampleScore,
      fillerPenalty,
    },
    stats: {
      wordCount: words.length,
      sentenceCount: sentences.length,
      avgSentenceLength: Math.round(words.length / Math.max(sentences.length, 1)),
      fillerCount,
    },
  };
}

export function evaluateHR(question, answer, starKeywords) {
  if (!answer || answer.trim().length === 0) {
    return { score: 0, feedback: 'No response provided.', starAnalysis: {} };
  }

  const text = answer.toLowerCase().trim();
  const words = text.split(/\s+/);

  // STAR method analysis
  const starAnalysis = {
    situation: 0,
    task: 0,
    action: 0,
    result: 0,
  };

  if (starKeywords) {
    for (const [component, keywords] of Object.entries(starKeywords)) {
      const matchCount = keywords.filter(k => text.includes(k.toLowerCase())).length;
      starAnalysis[component] = Math.min(25, Math.round((matchCount / Math.max(keywords.length, 1)) * 25));
    }
  } else {
    // Generic STAR detection
    const genericStar = {
      situation: ['when', 'during', 'at', 'in my', 'there was', 'we had', 'the team', 'situation'],
      task: ['needed to', 'had to', 'was responsible', 'my role', 'goal', 'objective', 'task'],
      action: ['i decided', 'i took', 'i created', 'i organized', 'i led', 'i worked', 'i implemented', 'i built'],
      result: ['result', 'outcome', 'achieved', 'completed', 'improved', 'learned', 'success', 'delivered'],
    };

    for (const [component, keywords] of Object.entries(genericStar)) {
      const matchCount = keywords.filter(k => text.includes(k)).length;
      starAnalysis[component] = Math.min(25, Math.round((matchCount / keywords.length) * 25));
    }
  }

  const starScore = starAnalysis.situation + starAnalysis.task + starAnalysis.action + starAnalysis.result;

  // Clarity (0-15)
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgLen = words.length / Math.max(sentences.length, 1);
  const clarityScore = avgLen >= 10 && avgLen <= 25 ? 15 : avgLen > 25 ? 8 : 5;

  // Responsibility taking (0-15)
  const responsibilityIndicators = ['i took', 'i was responsible', 'i led', 'i decided', 'my contribution', 'i owned', 'i ensured'];
  const respCount = responsibilityIndicators.filter(ind => text.includes(ind)).length;
  const responsibilityScore = Math.min(15, respCount * 5);

  // Experience consistency - bonus for detail
  const detailScore = words.length >= 50 ? 10 : words.length >= 25 ? 5 : 2;

  const rawScore = Math.min(100, starScore + clarityScore + responsibilityScore + detailScore);

  // Behavioral strengths
  const strengths = [];
  if (starAnalysis.situation >= 15) strengths.push('Clear context setting');
  if (starAnalysis.action >= 15) strengths.push('Strong action-oriented responses');
  if (starAnalysis.result >= 15) strengths.push('Focus on outcomes and results');
  if (responsibilityScore >= 10) strengths.push('Takes ownership and responsibility');
  if (words.length >= 80) strengths.push('Provides detailed responses');

  const concerns = [];
  if (starAnalysis.situation < 10) concerns.push('Lacks clear context/situation description');
  if (starAnalysis.action < 10) concerns.push('Missing specific actions taken');
  if (starAnalysis.result < 10) concerns.push('Does not highlight outcomes or results');
  if (responsibilityScore < 5) concerns.push('Could demonstrate more ownership');
  if (words.length < 25) concerns.push('Responses are too brief');

  return {
    score: rawScore,
    feedback: generateFeedback(rawScore),
    starAnalysis,
    strengths,
    concerns,
    starMethodUsed: Object.values(starAnalysis).filter(v => v >= 10).length >= 3,
  };
}

export function evaluateTechnical(answer, expectedKeywords) {
  if (!answer || answer.trim().length === 0) {
    return { score: 0, feedback: 'No response provided.' };
  }

  const text = answer.toLowerCase().trim();
  const words = text.split(/\s+/);

  // Keyword matching
  const matchedKeywords = expectedKeywords.filter(k => text.includes(k.toLowerCase()));
  const keywordScore = Math.round((matchedKeywords.length / expectedKeywords.length) * 60);

  // Depth and clarity (0-25)
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  let depthScore = 0;
  if (words.length >= 80) depthScore = 25;
  else if (words.length >= 50) depthScore = 20;
  else if (words.length >= 25) depthScore = 15;
  else if (words.length >= 10) depthScore = 8;
  else depthScore = 3;

  // Technical accuracy indicators (0-15)
  const technicalIndicators = [
    'because', 'therefore', 'means', 'works by', 'process', 'algorithm',
    'complexity', 'trade-off', 'advantage', 'disadvantage', 'use case',
    'implementation', 'example', 'performance', 'scalability',
  ];
  const techCount = technicalIndicators.filter(ind => text.includes(ind)).length;
  const techScore = Math.min(15, techCount * 3);

  const score = Math.min(100, keywordScore + depthScore + techScore);

  return {
    score,
    feedback: generateFeedback(score),
    matchedKeywords,
    missedKeywords: expectedKeywords.filter(k => !matchedKeywords.includes(k)),
    wordCount: words.length,
  };
}

function generateFeedback(score) {
  if (score >= 85) return 'Excellent response demonstrating strong understanding and communication skills.';
  if (score >= 70) return 'Good response with solid content. Minor improvements could enhance clarity.';
  if (score >= 55) return 'Adequate response covering key points. More depth and examples would strengthen the answer.';
  if (score >= 40) return 'Basic response that touches on some relevant points but lacks depth and structure.';
  if (score >= 20) return 'Weak response that needs significant improvement in content, structure, and depth.';
  return 'Insufficient response. Please provide a more detailed and relevant answer.';
}
