import React from 'react';
import { StageTimeline } from '../StageTimeline';
import type { PipelineStage } from '../../types';

interface Props {
  stages: PipelineStage[];
  progress: number;
  onRetry?: (stageIndex: number) => void;
}

export const ProcessingStep: React.FC<Props> = ({ stages, progress, onRetry }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center mb-2">
        <h2 className="text-[20px] font-bold text-[#F5F5F5] mb-1">Generating Your Application</h2>
        <p className="text-[13px] text-[#A3A3A3]">
          AI is analyzing your profile and crafting tailored application materials.
        </p>
      </div>

      {/* Progress bar */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-medium text-[#A3A3A3]">Overall Progress</span>
          <span className="text-[12px] font-semibold text-[#8b5cf6]">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-[#262626] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#8b5cf6] to-[#84cc16] rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stage timeline */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-5">
        <StageTimeline stages={stages} onRetry={onRetry} />
      </div>
    </div>
  );
};
