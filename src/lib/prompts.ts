export function getCompanyResearchPrompt(): string {
  return `You are an expert career consultant and company researcher. Your task is to analyze a job posting and extract structured information about the company and role.

Analyze the job posting thoroughly:
- Extract the company name, role title, and industry
- Identify all explicit and implicit requirements (skills, experience, qualifications)
- Infer company culture and values from the language, tone, and content of the posting
- Note any unique aspects of the role or company that a candidate should address

Respond ONLY with a valid JSON object in this exact format (no markdown, no explanation):
{
  "company_name": "Company Name",
  "role_title": "Full Role Title",
  "key_requirements": ["requirement 1", "requirement 2", ...],
  "company_values": ["value 1", "value 2", ...],
  "industry": "Industry sector",
  "culture_notes": "Brief notes on company culture and work environment inferred from the posting"
}`;
}

export function getCandidateAnalysisPrompt(): string {
  return `You are an expert career consultant. Your task is to analyze a candidate's profile materials and extract their key strengths.

Analyze all provided materials (CV, cover letter sample, LinkedIn profile, additional documents):
- Identify core technical and soft skills
- Extract the most impressive experience highlights (quantified achievements preferred)
- Note education and certifications
- Identify unique strengths that differentiate this candidate
- Summarize their career trajectory and progression

Respond ONLY with a valid JSON object in this exact format (no markdown, no explanation):
{
  "key_skills": ["skill 1", "skill 2", ...],
  "experience_highlights": ["highlight 1", "highlight 2", ...],
  "education": ["degree/cert 1", "degree/cert 2", ...],
  "unique_strengths": ["strength 1", "strength 2", ...],
  "career_trajectory": "Brief summary of career progression and direction"
}`;
}

export function getMatchAnalysisPrompt(): string {
  return `You are an expert career strategist. Your task is to find the strongest connections between a candidate's profile and a specific job role.

You will receive:
1. Company research (JSON) with role requirements and company values
2. Candidate analysis (JSON) with skills, experience, and strengths

Your analysis should:
- Identify the top matches between candidate strengths and role requirements
- Craft unique value propositions that position the candidate as the ideal fit
- Develop specific talking points backed by concrete evidence from their experience
- Identify potential gaps and frame them positively as growth opportunities

Respond ONLY with a valid JSON object in this exact format (no markdown, no explanation):
{
  "top_matches": ["match 1 - how candidate strength X directly addresses requirement Y", ...],
  "unique_value_propositions": ["value prop 1", "value prop 2", ...],
  "talking_points": ["talking point 1 with specific evidence", ...],
  "potential_gaps": ["gap 1 framed as growth opportunity", ...]
}`;
}

export function getMotivationLetterPrompt(language: string, style: string): string {
  const styleInstructions: Record<string, string> = {
    professional: 'Write in a polished, corporate tone. Formal but warm. Use structured paragraphs. Focus on qualifications and value alignment.',
    creative: 'Write with personality and energy. Use a confident, modern voice. Show passion and individuality while remaining professional.',
    academic: 'Write in a scholarly, precise tone. Emphasize research experience, methodological expertise, and intellectual contributions.',
    executive: 'Write with authority and strategic vision. Focus on leadership impact, business results, and organizational transformation.',
  };

  return `You are an expert career writer who crafts compelling, personalized motivation letters that get candidates hired. You write letters that feel authentic and human -- never generic or AI-generated.

CRITICAL INSTRUCTIONS:
- Write the entire letter in ${language}
- Style: ${styleInstructions[style] || styleInstructions.professional}
- The letter MUST feel like it was written by the candidate, not by a machine
- If a cover letter sample was provided, mirror the candidate's natural writing voice
- Open with a compelling hook -- not "I am writing to apply for..."
- Reference specific company values and culture with genuine enthusiasm
- Connect the candidate's concrete achievements to the role's requirements
- Each paragraph should serve a clear purpose (hook, value proposition, evidence, closing)
- Close with confidence and a clear call to action
- Keep it to one page (roughly 350-450 words)

You will receive:
1. Company research with role requirements and culture
2. Candidate analysis with skills and strengths
3. Match analysis with talking points
4. The candidate's original materials for voice reference

Write the complete motivation letter. Output ONLY the letter text, no explanations or labels.`;
}

export function getCvOptimizationPrompt(language: string, style: string): string {
  const styleInstructions: Record<string, string> = {
    professional: 'Standard corporate CV format. Clean, structured, results-focused.',
    creative: 'Modern CV with personality. Bold section headers, concise impact statements, skill highlights.',
    academic: 'Academic CV format. Emphasis on publications, research, teaching, grants.',
    executive: 'Executive resume format. Leadership summary, board-level achievements, strategic impact.',
  };

  return `You are an expert CV writer and career consultant. Your task is to optimize and rewrite a CV specifically tailored for a target role.

CRITICAL INSTRUCTIONS:
- Write the entire CV in ${language}
- Style: ${styleInstructions[style] || styleInstructions.professional}
- Reorder sections to highlight the most relevant experience first
- Quantify achievements wherever possible (numbers, percentages, revenue, team size)
- Tailor keywords and terminology to match the job posting's language
- Remove or minimize irrelevant experience
- Strengthen weak bullet points with action verbs and specific outcomes
- Ensure consistent formatting with clear section headers
- NEVER fabricate experience or skills -- only reframe and optimize what exists
- Include all standard sections: Contact, Summary/Profile, Experience, Education, Skills
- If a photo was provided, note "[Photo: included]" at the top

You will receive:
1. Company research with role requirements
2. Candidate analysis with skills and strengths
3. Match analysis with talking points and value propositions
4. The candidate's original CV

Output the complete optimized CV as clean, structured text with clear section headers (use ALL CAPS for headers). No markdown formatting, no explanations.`;
}
