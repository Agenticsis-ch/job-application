export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  estimatedCost: number;
}

export interface UploadedFile {
  name: string;
  type: string;
  content: string;
  preview?: string;
}

export interface UserInputs {
  cv: UploadedFile | null;
  cvText: string;
  coverLetter: UploadedFile | null;
  coverLetterText: string;
  photo: UploadedFile | null;
  linkedinUrl: string;
  additionalText: string;
  jobPosting: string;
  jobPostingUrl: string;
}

export interface ApplicationConfig {
  language: string;
  style: string;
  outputFormat: 'text' | 'html' | 'pdf';
}

export type StageStatus = 'pending' | 'active' | 'complete' | 'error';

export interface PipelineStage {
  id: string;
  label: string;
  description: string;
  status: StageStatus;
  output?: string;
  error?: string;
}

export interface CompanyResearch {
  company_name: string;
  role_title: string;
  key_requirements: string[];
  company_values: string[];
  industry: string;
  culture_notes: string;
}

export interface CandidateAnalysis {
  key_skills: string[];
  experience_highlights: string[];
  education: string[];
  unique_strengths: string[];
  career_trajectory: string;
}

export interface MatchAnalysis {
  top_matches: string[];
  unique_value_propositions: string[];
  talking_points: string[];
  potential_gaps: string[];
}

export interface PipelineResult {
  companyResearch: CompanyResearch;
  candidateAnalysis: CandidateAnalysis;
  matchAnalysis: MatchAnalysis;
  motivationLetter: string;
  optimizedCv: string;
}

export type AppStep = 1 | 2 | 3 | 4;
