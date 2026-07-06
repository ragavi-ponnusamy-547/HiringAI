// Resume parser - extracts structured data from PDF text

export function parseResumeText(rawText) {
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  const fullText = rawText.toLowerCase();

  return {
    name: extractName(lines),
    email: extractEmail(rawText),
    phone: extractPhone(rawText),
    education: extractEducation(lines, fullText),
    skills: extractSkills(lines, fullText),
    experience: extractExperience(lines, fullText),
    projects: extractProjects(lines, fullText),
    certifications: extractCertifications(lines, fullText),
    github: extractLink(rawText, 'github'),
    linkedin: extractLink(rawText, 'linkedin'),
    summary: extractSummary(lines, fullText),
    rawText,
  };
}

function extractName(lines) {
  // The name is usually the first meaningful line
  for (const line of lines.slice(0, 5)) {
    const cleaned = line.replace(/[^a-zA-Z\s.]/g, '').trim();
    // Skip common headers
    if (/^(resume|curriculum|cv|portfolio)/i.test(cleaned)) continue;
    // Name typically has 2-4 words, all capitalized or title case
    const words = cleaned.split(/\s+/).filter(w => w.length > 1);
    if (words.length >= 2 && words.length <= 5) {
      const allCapOrTitle = words.every(w => /^[A-Z]/.test(w));
      if (allCapOrTitle) return words.join(' ');
    }
    // If it's all uppercase, likely a name
    if (cleaned.length > 3 && cleaned.length < 40 && /^[A-Z\s.]+$/.test(cleaned)) {
      return cleaned.split(/\s+/).map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
    }
  }
  return lines[0]?.replace(/[^a-zA-Z\s]/g, '').trim() || 'Unknown Candidate';
}

function extractEmail(text) {
  const match = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0] : null;
}

function extractPhone(text) {
  const match = text.match(/[\+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]{7,15}/);
  return match ? match[0].trim() : null;
}

function extractLink(text, platform) {
  const patterns = {
    github: /(?:https?:\/\/)?(?:www\.)?github\.com\/[a-zA-Z0-9_-]+/i,
    linkedin: /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+/i,
  };
  const match = text.match(patterns[platform]);
  return match ? match[0] : null;
}

function extractEducation(lines, fullText) {
  const eduKeywords = ['education', 'academic', 'qualification', 'degree', 'university', 'college', 'school'];
  const degreePatterns = [
    /b\.?tech|b\.?e\.?|bachelor|b\.?sc|b\.?s\b|bca|bba/i,
    /m\.?tech|m\.?e\.?|master|m\.?sc|m\.?s\b|mca|mba/i,
    /ph\.?d|doctorate/i,
    /diploma|intermediate|high school|12th|10th|hsc|ssc/i,
  ];
  const education = [];
  let inEduSection = false;

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (eduKeywords.some(k => lineLower.includes(k) && lineLower.length < 30)) {
      inEduSection = true;
      continue;
    }

    if (inEduSection) {
      // Check if we've hit a new section
      if (isSectionHeader(lineLower)) {
        inEduSection = false;
        continue;
      }

      if (degreePatterns.some(p => p.test(lines[i])) || /\d{4}/.test(lines[i])) {
        education.push(lines[i]);
      }
    }
  }

  // Fallback: search whole text for degree mentions
  if (education.length === 0) {
    for (const line of lines) {
      if (degreePatterns.some(p => p.test(line))) {
        education.push(line);
      }
    }
  }

  return education.slice(0, 5);
}

function extractSkills(lines, fullText) {
  const skillKeywords = ['skills', 'technical skills', 'technologies', 'tools', 'proficiency', 'competencies'];
  const skills = new Set();
  let inSkillSection = false;

  // Common tech skills to detect
  const knownSkills = [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'php', 'swift', 'kotlin',
    'react', 'angular', 'vue', 'next.js', 'node.js', 'express', 'django', 'flask', 'spring', 'fastapi',
    'html', 'css', 'sass', 'tailwind', 'bootstrap', 'jquery',
    'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'firebase', 'sqlite',
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd',
    'git', 'github', 'gitlab', 'linux', 'bash', 'shell',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'nlp', 'computer vision',
    'data science', 'pandas', 'numpy', 'scikit-learn', 'tableau', 'power bi',
    'rest api', 'graphql', 'websocket', 'grpc', 'microservices',
    'agile', 'scrum', 'jira', 'figma', 'photoshop',
    'react native', 'flutter', 'android', 'ios', 'swiftui',
    'webpack', 'vite', 'babel', 'npm', 'yarn',
    'jest', 'mocha', 'cypress', 'selenium', 'junit', 'pytest',
  ];

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (skillKeywords.some(k => lineLower.includes(k) && lineLower.length < 30)) {
      inSkillSection = true;
      continue;
    }

    if (inSkillSection) {
      if (isSectionHeader(lineLower) && !skillKeywords.some(k => lineLower.includes(k))) {
        inSkillSection = false;
        continue;
      }
      // Parse comma/pipe/bullet separated skills
      const items = lines[i].split(/[,|•·▪►●○■□→\-]/);
      items.forEach(item => {
        const skill = item.trim().toLowerCase();
        if (skill.length > 1 && skill.length < 30) {
          skills.add(skill);
        }
      });
    }
  }

  // Fallback: detect known skills in full text
  for (const skill of knownSkills) {
    if (fullText.includes(skill.toLowerCase())) {
      skills.add(skill);
    }
  }

  return [...skills].map(s => s.replace(/^\W+|\W+$/g, '').trim()).filter(s => s.length > 1);
}

function extractExperience(lines, fullText) {
  const expKeywords = ['experience', 'work history', 'employment', 'professional experience'];
  const experience = [];
  let inExpSection = false;

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (expKeywords.some(k => lineLower.includes(k) && lineLower.length < 35)) {
      inExpSection = true;
      continue;
    }

    if (inExpSection) {
      if (isSectionHeader(lineLower) && !expKeywords.some(k => lineLower.includes(k))) {
        inExpSection = false;
        continue;
      }
      if (lines[i].length > 5) {
        experience.push(lines[i]);
      }
    }
  }

  return experience.slice(0, 15);
}

function extractProjects(lines, fullText) {
  const projKeywords = ['projects', 'personal projects', 'academic projects', 'key projects'];
  const projects = [];
  let inProjSection = false;

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (projKeywords.some(k => lineLower.includes(k) && lineLower.length < 35)) {
      inProjSection = true;
      continue;
    }

    if (inProjSection) {
      if (isSectionHeader(lineLower) && !projKeywords.some(k => lineLower.includes(k))) {
        inProjSection = false;
        continue;
      }
      if (lines[i].length > 5) {
        projects.push(lines[i]);
      }
    }
  }

  return projects.slice(0, 15);
}

function extractCertifications(lines, fullText) {
  const certKeywords = ['certifications', 'certificates', 'courses', 'training', 'credentials'];
  const certs = [];
  let inCertSection = false;

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (certKeywords.some(k => lineLower.includes(k) && lineLower.length < 35)) {
      inCertSection = true;
      continue;
    }

    if (inCertSection) {
      if (isSectionHeader(lineLower) && !certKeywords.some(k => lineLower.includes(k))) {
        inCertSection = false;
        continue;
      }
      if (lines[i].length > 5) {
        certs.push(lines[i]);
      }
    }
  }

  return certs.slice(0, 10);
}

function extractSummary(lines, fullText) {
  const sumKeywords = ['summary', 'objective', 'about me', 'profile', 'introduction'];
  let inSummary = false;
  const summaryLines = [];

  for (let i = 0; i < lines.length; i++) {
    const lineLower = lines[i].toLowerCase();

    if (sumKeywords.some(k => lineLower.includes(k) && lineLower.length < 25)) {
      inSummary = true;
      continue;
    }

    if (inSummary) {
      if (isSectionHeader(lineLower)) break;
      summaryLines.push(lines[i]);
    }
  }

  return summaryLines.join(' ').slice(0, 500) || null;
}

function isSectionHeader(lineLower) {
  const sections = [
    'education', 'skills', 'experience', 'projects', 'certifications',
    'achievements', 'awards', 'publications', 'languages', 'interests',
    'hobbies', 'references', 'summary', 'objective', 'contact',
    'work history', 'employment', 'technical skills', 'courses', 'training',
  ];
  return sections.some(s => {
    const cleaned = lineLower.replace(/[^a-z\s]/g, '').trim();
    return cleaned === s || cleaned.startsWith(s + ' ') || cleaned.endsWith(' ' + s);
  });
}
