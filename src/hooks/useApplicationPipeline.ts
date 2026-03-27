import { useState, useCallback, useRef } from 'react';
import { callAnthropic, callAnthropicStreaming, extractJSON } from '../lib/anthropic';
import {
  getCompanyResearchPrompt,
  getCandidateAnalysisPrompt,
  getMatchAnalysisPrompt,
  getMotivationLetterPrompt,
  getCvOptimizationPrompt,
} from '../lib/prompts';
import type {
  PipelineStage,
  PipelineResult,
  CompanyResearch,
  CandidateAnalysis,
  MatchAnalysis,
  UserInputs,
  ApplicationConfig,
} from '../types';

const INITIAL_STAGES: PipelineStage[] = [
  { id: 'company', label: 'Company Research', description: 'Analyzing the job posting and researching the company', status: 'pending' },
  { id: 'candidate', label: 'Candidate Analysis', description: 'Analyzing your profile, skills, and experience', status: 'pending' },
  { id: 'match', label: 'Match Analysis', description: 'Finding the best matches between your profile and this role', status: 'pending' },
  { id: 'letter', label: 'Motivation Letter', description: 'Crafting a tailored motivation letter', status: 'pending' },
  { id: 'cv', label: 'CV Optimization', description: 'Optimizing your CV for this specific role', status: 'pending' },
];

export function useApplicationPipeline() {
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_STAGES);
  const [result, setResult] = useState<PipelineResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const intermediateRef = useRef<{
    companyResearch?: CompanyResearch;
    candidateAnalysis?: CandidateAnalysis;
    matchAnalysis?: MatchAnalysis;
  }>({});

  const updateStage = useCallback((index: number, updates: Partial<PipelineStage>) => {
    setStages((prev) => prev.map((s, i) => (i === index ? { ...s, ...updates } : s)));
  }, []);

  const buildCandidateMessage = (inputs: UserInputs): string => {
    const parts: string[] = [];
    const cvContent = inputs.cv?.content || inputs.cvText;
    if (cvContent) parts.push(`=== CV / Resume ===\n${cvContent}`);
    const clContent = inputs.coverLetter?.content || inputs.coverLetterText;
    if (clContent) parts.push(`=== Cover Letter Sample ===\n${clContent}`);
    if (inputs.linkedinUrl) parts.push(`=== LinkedIn Profile ===\n${inputs.linkedinUrl}`);
    if (inputs.additionalText) parts.push(`=== Additional Information ===\n${inputs.additionalText}`);
    return parts.join('\n\n');
  };

  const buildJobMessage = (inputs: UserInputs): string => {
    if (inputs.jobPosting.trim()) return inputs.jobPosting;
    if (inputs.jobPostingUrl.trim()) return `Job posting URL: ${inputs.jobPostingUrl}\n\nNote: Please analyze based on the URL. If you cannot access the URL, extract what information you can from it.`;
    return '';
  };

  const runPipeline = useCallback(
    async (
      apiKey: string,
      inputs: UserInputs,
      config: ApplicationConfig,
      addUsage: (input: number, output: number) => void
    ) => {
      setIsRunning(true);
      setResult(null);
      setStages(INITIAL_STAGES.map((s) => ({ ...s, status: 'pending', output: undefined, error: undefined })));
      intermediateRef.current = {};

      const jobMessage = buildJobMessage(inputs);
      const candidateMessage = buildCandidateMessage(inputs);
      const cvContent = inputs.cv?.content || inputs.cvText;

      try {
        // Stage 1: Company Research
        updateStage(0, { status: 'active' });
        const s1 = await callAnthropic(apiKey, getCompanyResearchPrompt(), jobMessage, 2048);
        addUsage(s1.inputTokens, s1.outputTokens);
        const companyResearch = extractJSON<CompanyResearch>(s1.text);
        if (!companyResearch) throw new Error('AI returned unexpected format for company research.');
        intermediateRef.current.companyResearch = companyResearch;
        updateStage(0, {
          status: 'complete',
          output: `Company: ${companyResearch.company_name}\nRole: ${companyResearch.role_title}\nIndustry: ${companyResearch.industry}\nRequirements: ${companyResearch.key_requirements.join(', ')}`,
        });

        // Stage 2: Candidate Analysis
        updateStage(1, { status: 'active' });
        const s2 = await callAnthropic(apiKey, getCandidateAnalysisPrompt(), candidateMessage, 2048);
        addUsage(s2.inputTokens, s2.outputTokens);
        const candidateAnalysis = extractJSON<CandidateAnalysis>(s2.text);
        if (!candidateAnalysis) throw new Error('AI returned unexpected format for candidate analysis.');
        intermediateRef.current.candidateAnalysis = candidateAnalysis;
        updateStage(1, {
          status: 'complete',
          output: `Key Skills: ${candidateAnalysis.key_skills.join(', ')}\nStrengths: ${candidateAnalysis.unique_strengths.join(', ')}\nTrajectory: ${candidateAnalysis.career_trajectory}`,
        });

        // Stage 3: Match Analysis
        updateStage(2, { status: 'active' });
        const matchInput = `=== Company Research ===\n${JSON.stringify(companyResearch, null, 2)}\n\n=== Candidate Analysis ===\n${JSON.stringify(candidateAnalysis, null, 2)}`;
        const s3 = await callAnthropic(apiKey, getMatchAnalysisPrompt(), matchInput, 2048);
        addUsage(s3.inputTokens, s3.outputTokens);
        const matchAnalysis = extractJSON<MatchAnalysis>(s3.text);
        if (!matchAnalysis) throw new Error('AI returned unexpected format for match analysis.');
        intermediateRef.current.matchAnalysis = matchAnalysis;
        updateStage(2, {
          status: 'complete',
          output: `Top Matches: ${matchAnalysis.top_matches.slice(0, 3).join('; ')}\nValue Props: ${matchAnalysis.unique_value_propositions.slice(0, 2).join('; ')}`,
        });

        // Stage 4: Motivation Letter (streaming)
        updateStage(3, { status: 'active', output: '' });
        const letterContext = `=== Company Research ===\n${JSON.stringify(companyResearch, null, 2)}\n\n=== Candidate Analysis ===\n${JSON.stringify(candidateAnalysis, null, 2)}\n\n=== Match Analysis ===\n${JSON.stringify(matchAnalysis, null, 2)}\n\n=== Original Candidate Materials ===\n${candidateMessage}`;
        let motivationLetter = '';
        const s4 = await callAnthropicStreaming(
          apiKey,
          getMotivationLetterPrompt(config.language, config.style),
          letterContext,
          4096,
          (chunk) => {
            motivationLetter += chunk;
            updateStage(3, { output: motivationLetter });
          }
        );
        addUsage(s4.inputTokens, s4.outputTokens);
        updateStage(3, { status: 'complete', output: motivationLetter });

        // Stage 5: CV Optimization (streaming)
        updateStage(4, { status: 'active', output: '' });
        const cvContext = `=== Company Research ===\n${JSON.stringify(companyResearch, null, 2)}\n\n=== Candidate Analysis ===\n${JSON.stringify(candidateAnalysis, null, 2)}\n\n=== Match Analysis ===\n${JSON.stringify(matchAnalysis, null, 2)}\n\n=== Original CV ===\n${cvContent}`;
        let optimizedCv = '';
        const s5 = await callAnthropicStreaming(
          apiKey,
          getCvOptimizationPrompt(config.language, config.style),
          cvContext,
          4096,
          (chunk) => {
            optimizedCv += chunk;
            updateStage(4, { output: optimizedCv });
          }
        );
        addUsage(s5.inputTokens, s5.outputTokens);
        updateStage(4, { status: 'complete', output: optimizedCv });

        const finalResult: PipelineResult = {
          companyResearch,
          candidateAnalysis,
          matchAnalysis,
          motivationLetter,
          optimizedCv,
        };
        setResult(finalResult);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setStages((prev) => {
          const activeIndex = prev.findIndex((s) => s.status === 'active');
          if (activeIndex >= 0) {
            return prev.map((s, i) => (i === activeIndex ? { ...s, status: 'error' as const, error: errorMsg } : s));
          }
          return prev;
        });
      } finally {
        setIsRunning(false);
      }
    },
    [updateStage]
  );

  const retryFromStage = useCallback(
    async (
      stageIndex: number,
      apiKey: string,
      inputs: UserInputs,
      config: ApplicationConfig,
      addUsage: (input: number, output: number) => void
    ) => {
      // Reset stages from the failed one onward
      setStages((prev) =>
        prev.map((s, i) =>
          i >= stageIndex ? { ...s, status: 'pending' as const, output: undefined, error: undefined } : s
        )
      );
      // Re-run the full pipeline (simplified retry)
      await runPipeline(apiKey, inputs, config, addUsage);
    },
    [runPipeline]
  );

  const reset = useCallback(() => {
    setStages(INITIAL_STAGES);
    setResult(null);
    setIsRunning(false);
    intermediateRef.current = {};
  }, []);

  const completedCount = stages.filter((s) => s.status === 'complete').length;
  const progress = Math.round((completedCount / stages.length) * 100);

  return { stages, result, isRunning, progress, runPipeline, retryFromStage, reset };
}
