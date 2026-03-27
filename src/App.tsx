import React, { useState, useCallback } from 'react';
import { FileText, Upload, Settings2, Sparkles, CheckCircle2 } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTokenCounter } from './hooks/useTokenCounter';
import { useApplicationPipeline } from './hooks/useApplicationPipeline';
import { Header } from './components/Header';
import { DataNotice } from './components/DataNotice';
import { FooterCTA } from './components/FooterCTA';
import { SettingsModal } from './components/SettingsModal';
import { InputStep } from './components/steps/InputStep';
import { ConfigStep } from './components/steps/ConfigStep';
import { ProcessingStep } from './components/steps/ProcessingStep';
import { ResultsStep } from './components/steps/ResultsStep';
import type { AppStep, UserInputs, ApplicationConfig } from './types';

const LS_PREFIX = 'agenticsis_job-application';

const INITIAL_INPUTS: UserInputs = {
  cv: null,
  cvText: '',
  coverLetter: null,
  coverLetterText: '',
  photo: null,
  linkedinUrl: '',
  additionalText: '',
  jobPosting: '',
  jobPostingUrl: '',
};

const INITIAL_CONFIG: ApplicationConfig = {
  language: 'English',
  style: 'professional',
  outputFormat: 'pdf',
};

const STEPS = [
  { num: 1, label: 'Upload', icon: Upload },
  { num: 2, label: 'Configure', icon: Settings2 },
  { num: 3, label: 'Generate', icon: Sparkles },
  { num: 4, label: 'Results', icon: CheckCircle2 },
];

function App() {
  const [apiKey, setApiKey] = useLocalStorage(`${LS_PREFIX}_api_key`, '');
  const [currentStep, setCurrentStep] = useState<AppStep>(1);
  const [inputs, setInputs] = useState<UserInputs>(INITIAL_INPUTS);
  const [config, setConfig] = useState<ApplicationConfig>(INITIAL_CONFIG);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const { usage, totalTokens, addUsage } = useTokenCounter();
  const pipeline = useApplicationPipeline();

  const hasApiKey = apiKey.length > 0;

  const handleUpdateInputs = useCallback((updates: Partial<UserInputs>) => {
    setInputs((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleUpdateConfig = useCallback((updates: Partial<ApplicationConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  }, []);

  const handleGenerate = useCallback(async () => {
    setCurrentStep(3);
    await pipeline.runPipeline(apiKey, inputs, config, addUsage);
    // Auto-advance to results when done
    if (pipeline.result) {
      setCurrentStep(4);
    }
  }, [apiKey, inputs, config, addUsage, pipeline]);

  const handleStartOver = useCallback(() => {
    setCurrentStep(1);
    setInputs(INITIAL_INPUTS);
    setConfig(INITIAL_CONFIG);
    pipeline.reset();
  }, [pipeline]);

  const handleUpdateLetter = useCallback((content: string) => {
    if (pipeline.result) {
      pipeline.result.motivationLetter = content;
    }
  }, [pipeline]);

  const handleUpdateCv = useCallback((content: string) => {
    if (pipeline.result) {
      pipeline.result.optimizedCv = content;
    }
  }, [pipeline]);

  // Auto-advance to step 4 when pipeline completes
  React.useEffect(() => {
    if (currentStep === 3 && pipeline.result && !pipeline.isRunning) {
      setCurrentStep(4);
    }
  }, [currentStep, pipeline.result, pipeline.isRunning]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        hasApiKey={hasApiKey}
        tokenUsage={usage}
        totalTokens={totalTokens}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <DataNotice />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        apiKey={apiKey}
        onSaveApiKey={setApiKey}
        onClearApiKey={() => setApiKey('')}
      />

      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Step indicator */}
          <div className="flex items-center justify-center gap-1 mb-8">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.num;
              const isComplete = currentStep > step.num;
              const isPending = currentStep < step.num;

              return (
                <React.Fragment key={step.num}>
                  {index > 0 && (
                    <div
                      className={`w-8 sm:w-12 h-[2px] ${
                        isComplete ? 'bg-[#84cc16]' : 'bg-[#262626]'
                      }`}
                    />
                  )}
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-[#8b5cf6] text-white'
                          : isComplete
                          ? 'bg-[#84cc16] text-[#0A0A0A]'
                          : 'bg-[#262626] text-[#A3A3A3]'
                      }`}
                    >
                      <Icon size={14} />
                    </div>
                    <span
                      className={`text-[12px] font-medium hidden sm:block ${
                        isActive
                          ? 'text-[#F5F5F5]'
                          : isComplete
                          ? 'text-[#84cc16]'
                          : 'text-[#A3A3A3]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Empty state - no API key on first visit */}
          {currentStep === 1 && !hasApiKey && inputs.cvText === '' && !inputs.cv && (
            <div className="bg-[#141414] border border-[#262626] rounded-xl p-8 text-center mb-6">
              <div className="w-14 h-14 rounded-xl bg-[#8b5cf6]/10 flex items-center justify-center mx-auto mb-4">
                <FileText size={28} className="text-[#8b5cf6]" />
              </div>
              <h2 className="text-[18px] font-bold text-[#F5F5F5] mb-2">
                Create a Tailored Job Application
              </h2>
              <p className="text-[14px] text-[#A3A3A3] max-w-md mx-auto mb-4">
                Upload your CV and a job posting. AI will research the company, analyze your profile, and generate a tailored motivation letter and optimized CV.
              </p>
              <button
                onClick={() => setSettingsOpen(true)}
                className="px-4 py-2 bg-[#8b5cf6] text-white rounded-lg text-[14px] font-semibold hover:bg-[#7c3aed] transition-colors"
              >
                Add API Key to Get Started
              </button>
            </div>
          )}

          {/* Step content */}
          {currentStep === 1 && (
            <InputStep
              inputs={inputs}
              onUpdate={handleUpdateInputs}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <ConfigStep
              config={config}
              onUpdate={handleUpdateConfig}
              onBack={() => setCurrentStep(1)}
              onGenerate={handleGenerate}
              hasApiKey={hasApiKey}
              onOpenSettings={() => setSettingsOpen(true)}
            />
          )}

          {currentStep === 3 && (
            <ProcessingStep
              stages={pipeline.stages}
              progress={pipeline.progress}
              onRetry={(idx) => pipeline.retryFromStage(idx, apiKey, inputs, config, addUsage)}
            />
          )}

          {currentStep === 4 && pipeline.result && (
            <ResultsStep
              result={pipeline.result}
              config={config}
              photo={inputs.photo?.preview}
              onUpdateLetter={handleUpdateLetter}
              onUpdateCv={handleUpdateCv}
              onStartOver={handleStartOver}
            />
          )}
        </div>
      </main>

      <FooterCTA />
    </div>
  );
}

export default App;
