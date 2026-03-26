const OpenAI = require('openai');

let openai;

try {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
} catch (error) {
  console.warn('⚠️  OpenAI not initialized - API key required');
}

const analyzeResume = async (resumeText) => {
  // Use mock data if API key is not configured (for testing)
  if (!openai || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('demo')) {
    console.log('📋 Using mock analysis data (no API key configured)');
    return {
      ats_score: 75,
      skills: ['JavaScript', 'React', 'Node.js', 'MySQL', 'Express.js', 'REST API', 'Git'],
      missing_keywords: ['Docker', 'Kubernetes', 'AWS', 'CI/CD Pipeline', 'GraphQL'],
      suggestions: [
        'Add quantifiable achievements with metrics (e.g., "Improved performance by 40%")',
        'Include specific technologies and frameworks you have worked with',
        'Add certifications and continuous learning courses completed',
        'Include links to GitHub projects or portfolio showcasing your work',
        'Use action verbs like "Developed", "Designed", "Implemented" to start bullet points'
      ]
    };
  }

  const prompt = `You are an expert ATS resume analyzer.
Analyze the following resume and return a JSON response only.

Resume:
${resumeText}

Return this exact JSON:
{
  "ats_score": (number 0-100),
  "skills": (array of detected skills),
  "missing_keywords": (array of important missing keywords),
  "suggestions": (array of 5 actionable improvement suggestions)
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.3,
  });

  const content = response.choices[0].message.content.trim();
  return JSON.parse(content);
};

const matchJobDescription = async (resumeText, jobDescription) => {
  // Use mock data if API key is not configured (for testing)
  if (!openai || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('demo')) {
    console.log('📋 Using mock job matching data (no API key configured)');
    return {
      match_score: 68,
      matched_keywords: ['JavaScript', 'React', 'Node.js', 'Express', 'API Development'],
      missing_keywords: ['AWS', 'Docker', 'Kubernetes', 'CI/CD', 'Microservices', 'TypeScript'],
      gap_analysis: [
        'Add AWS experience (consider taking AWS certification course)',
        'Learn Docker and containerization for deployment',
        'Gain experience with CI/CD pipelines (GitHub Actions, Jenkins)',
        'Study microservices architecture patterns',
        'Upgrade JavaScript skills to TypeScript'
      ]
    };
  }

  const prompt = `You are a job matching expert.
Compare this resume to the job description and return JSON only.

Resume:
${resumeText}

Job Description:
${jobDescription}

Return this exact JSON:
{
  "match_score": (number 0-100),
  "matched_keywords": (array),
  "missing_keywords": (array of keywords in JD but missing from resume),
  "gap_analysis": (array of 3-5 specific gaps to address)
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.3,
  });

  const content = response.choices[0].message.content.trim();
  return JSON.parse(content);
};

const generateCoverLetter = async (resumeText, jobDescription) => {
  // Use mock data if API key is not configured (for testing)
  if (!openai || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('demo')) {
    console.log('📋 Using mock cover letter (no API key configured)');
    return `Dear Hiring Manager,

I am writing to express my strong interest in the position. With my extensive background in full-stack development and proven track record of delivering high-quality solutions, I am confident I would be a valuable addition to your team. My expertise in modern technologies such as React, Node.js, and database management, combined with my passion for creating robust and scalable applications, align perfectly with the requirements you've outlined.

During my career, I have successfully led projects from conception to deployment, collaborating with cross-functional teams to ensure successful outcomes. I am particularly drawn to your company's commitment to innovation and excellence. I am excited about the opportunity to contribute my skills and experience to your organization while continuing to grow professionally.

Thank you for considering my application. I would welcome the opportunity to discuss how my background, skills, and enthusiasm can contribute to your team's success.

Best regards`;
  }

  const prompt = `You are a professional career coach.
Write a tailored cover letter based on this resume and job description.

Resume:
${resumeText}

Job Description:
${jobDescription}

Instructions:
- Professional tone
- 3 paragraphs
- Highlight matching skills
- End with a strong call to action
- Return plain text only, no markdown`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1500,
    temperature: 0.7,
  });

  return response.choices[0].message.content.trim();
};

const optimizeLinkedIn = async (resumeText, targetRole) => {
  // Use mock data if API key is not configured (for testing)
  if (!openai || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY.includes('demo')) {
    console.log('📋 Using mock LinkedIn optimization (no API key configured)');
    return {
      headline: `Full-Stack Developer | React & Node.js Expert | Building Scalable Web Solutions`,
      about: `I'm a passionate full-stack developer with a strong track record of designing and developing high-performance web applications. With expertise in React, Node.js, and cloud technologies, I specialize in creating user-centric solutions that drive business results and enhance user experiences.

Over my career, I've successfully led development initiatives from concept to production, collaborating with product teams to define requirements and deliver innovative features. My technical foundation includes modern JavaScript frameworks, RESTful API design, database architecture, and agile development methodologies. I'm committed to writing clean, maintainable code and staying current with technology trends.

When I'm not coding, I'm passionate about mentoring junior developers and contributing to open-source projects. Let's connect if you're interested in discussing full-stack development, career growth, or innovative tech solutions!`
    };
  }

  const prompt = `You are a LinkedIn profile expert.
Based on this resume, return JSON only:

Resume:
${resumeText}

Target Role: ${targetRole}

Return this exact JSON:
{
  "headline": (optimized LinkedIn headline, max 220 chars),
  "about": (rewritten About section, 3 paragraphs, professional tone)
}`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
    temperature: 0.7,
  });

  const content = response.choices[0].message.content.trim();
  return JSON.parse(content);
};

module.exports = {
  analyzeResume,
  matchJobDescription,
  generateCoverLetter,
  optimizeLinkedIn,
};