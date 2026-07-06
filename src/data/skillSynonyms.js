// Semantic skill synonym map for intelligent matching
// Each key maps to an array of related skills/terms

export const skillSynonyms = {
  // Programming Languages
  'javascript': ['js', 'ecmascript', 'es6', 'es2015', 'vanilla js', 'frontend development'],
  'typescript': ['ts', 'typed javascript'],
  'python': ['py', 'python3', 'python2', 'cpython'],
  'java': ['j2ee', 'jdk', 'jvm', 'core java', 'advanced java'],
  'c++': ['cpp', 'c plus plus', 'stl'],
  'c#': ['csharp', 'c sharp', '.net', 'dotnet'],
  'ruby': ['rb', 'ruby on rails'],
  'go': ['golang'],
  'rust': ['rustlang'],
  'php': ['laravel', 'wordpress development'],
  'swift': ['ios development', 'swiftui'],
  'kotlin': ['android development', 'kotlin multiplatform'],

  // Frontend
  'react': ['reactjs', 'react.js', 'react hooks', 'react native', 'jsx', 'frontend framework'],
  'angular': ['angularjs', 'angular 2+', 'rxjs'],
  'vue': ['vuejs', 'vue.js', 'vue 3', 'nuxt'],
  'next.js': ['nextjs', 'next', 'server side rendering', 'ssr'],
  'html': ['html5', 'semantic html', 'web markup'],
  'css': ['css3', 'styling', 'responsive design', 'flexbox', 'grid'],
  'tailwind': ['tailwindcss', 'utility css'],
  'sass': ['scss', 'less', 'css preprocessor'],
  'webpack': ['bundler', 'vite', 'rollup', 'build tools'],

  // Backend
  'node.js': ['nodejs', 'node', 'express', 'expressjs', 'backend javascript', 'server side javascript'],
  'django': ['python web framework', 'django rest framework', 'drf'],
  'flask': ['python backend', 'backend api development', 'microframework'],
  'spring': ['spring boot', 'spring framework', 'java backend', 'java web'],
  'fastapi': ['python api', 'async python'],
  'rest api': ['restful', 'api development', 'web api', 'api design', 'http api'],
  'graphql': ['apollo', 'graphql api', 'query language'],

  // Databases
  'sql': ['mysql', 'postgresql', 'postgres', 'sqlite', 'relational database', 'rdbms', 'database management'],
  'postgresql': ['postgres', 'sql', 'rdbms', 'relational database'],
  'mysql': ['sql', 'mariadb', 'relational database'],
  'mongodb': ['mongo', 'nosql', 'document database', 'mongoose'],
  'redis': ['caching', 'in-memory database', 'key-value store'],
  'elasticsearch': ['search engine', 'elk', 'full text search'],
  'firebase': ['firestore', 'realtime database', 'baas'],

  // Cloud & DevOps
  'aws': ['amazon web services', 'ec2', 's3', 'lambda', 'cloud computing', 'cloud services'],
  'azure': ['microsoft azure', 'cloud computing', 'cloud services'],
  'gcp': ['google cloud', 'google cloud platform', 'cloud computing'],
  'docker': ['containerization', 'containers', 'docker compose'],
  'kubernetes': ['k8s', 'container orchestration', 'helm'],
  'ci/cd': ['continuous integration', 'continuous deployment', 'jenkins', 'github actions', 'gitlab ci', 'devops'],
  'terraform': ['infrastructure as code', 'iac', 'cloudformation'],
  'linux': ['unix', 'ubuntu', 'centos', 'shell scripting', 'bash'],

  // AI/ML
  'machine learning': ['ml', 'deep learning', 'ai', 'artificial intelligence', 'predictive modeling'],
  'tensorflow': ['tf', 'machine learning', 'deep learning', 'neural networks', 'keras'],
  'pytorch': ['torch', 'deep learning', 'neural networks'],
  'nlp': ['natural language processing', 'text analysis', 'sentiment analysis', 'bert', 'gpt'],
  'computer vision': ['cv', 'image processing', 'opencv', 'object detection'],
  'data science': ['data analysis', 'statistics', 'data mining', 'pandas', 'numpy'],
  'scikit-learn': ['sklearn', 'machine learning', 'classification', 'regression'],

  // Mobile
  'android': ['android development', 'kotlin', 'java mobile'],
  'ios': ['ios development', 'swift', 'objective-c', 'xcode'],
  'react native': ['cross-platform mobile', 'mobile development', 'react'],
  'flutter': ['dart', 'cross-platform mobile', 'mobile development'],

  // Tools & Practices
  'git': ['github', 'gitlab', 'bitbucket', 'version control', 'source control'],
  'agile': ['scrum', 'kanban', 'sprint', 'agile methodology', 'jira'],
  'testing': ['unit testing', 'jest', 'mocha', 'pytest', 'test driven development', 'tdd'],
  'microservices': ['service architecture', 'distributed systems', 'soa'],
  'system design': ['architecture', 'scalability', 'design patterns', 'distributed systems'],
};

// Job role to expected skills mapping
export const roleSkillMap = {
  'frontend developer': ['javascript', 'react', 'html', 'css', 'typescript', 'git', 'webpack', 'testing'],
  'backend developer': ['node.js', 'python', 'sql', 'rest api', 'docker', 'git', 'testing', 'linux'],
  'full stack developer': ['javascript', 'react', 'node.js', 'sql', 'html', 'css', 'git', 'docker', 'rest api'],
  'data scientist': ['python', 'machine learning', 'data science', 'sql', 'tensorflow', 'nlp', 'statistics'],
  'devops engineer': ['docker', 'kubernetes', 'ci/cd', 'aws', 'linux', 'terraform', 'git', 'python'],
  'mobile developer': ['react native', 'flutter', 'android', 'ios', 'javascript', 'git', 'rest api'],
  'machine learning engineer': ['python', 'tensorflow', 'pytorch', 'machine learning', 'data science', 'docker', 'sql'],
  'software engineer': ['javascript', 'python', 'java', 'sql', 'git', 'system design', 'testing', 'rest api'],
  'cloud engineer': ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'linux', 'ci/cd'],
};
