import React from 'react';
import { Check, Loader2, AlertCircle, Clock } from 'lucide-react';
import type { PipelineStage } from '../types';

interface Props {
  stages: PipelineStage[];
  onRetry?: (stageIndex: number) => void;
}

export const StageTimeline: React.FC<Props> = ({ stages, onRetry }) => {
  return (
    <div className="space-y-1">
      {stages.map((stage, index) => (
        <div key={stage.id} className="relative">
          {/* Connector line */}
          {index < stages.length - 1 && (
            <div
              className={`absolute left-[15px] top-[36px] w-[2px] h-[calc(100%-20px)] ${
                stage.status === 'complete' ? 'bg-[#84cc16]' : 'bg-[#262626]'
              }`}
            />
          )}

          <div className="flex gap-3">
            {/* Status icon */}
            <div className="flex-shrink-0 mt-1">
              {stage.status === 'pending' && (
                <div className="w-[30px] h-[30px] rounded-full bg-[#262626] flex items-center justify-center">
                  <Clock size={14} className="text-[#A3A3A3]" />
                </div>
              )}
              {stage.status === 'active' && (
                <div className="w-[30px] h-[30px] rounded-full bg-[#8b5cf6]/20 flex items-center justify-center animate-pulse-violet">
                  <Loader2 size={14} className="text-[#8b5cf6] animate-spin" />
                </div>
              )}
              {stage.status === 'complete' && (
                <div className="w-[30px] h-[30px] rounded-full bg-[#84cc16]/20 flex items-center justify-center">
                  <Check size={14} className="text-[#84cc16]" />
                </div>
              )}
              {stage.status === 'error' && (
                <div className="w-[30px] h-[30px] rounded-full bg-[#ef4444]/20 flex items-center justify-center">
                  <AlertCircle size={14} className="text-[#ef4444]" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 pb-4">
              <div className="flex items-center gap-2">
                <h3
                  className={`text-[14px] font-semibold ${
                    stage.status === 'active'
                      ? 'text-[#F5F5F5]'
                      : stage.status === 'complete'
                      ? 'text-[#84cc16]'
                      : stage.status === 'error'
                      ? 'text-[#ef4444]'
                      : 'text-[#A3A3A3]'
                  }`}
                >
                  {stage.label}
                </h3>
                {stage.status === 'active' && (
                  <span className="text-[11px] text-[#8b5cf6] font-medium">Processing...</span>
                )}
              </div>
              <p className="text-[12px] text-[#A3A3A3] mt-0.5">{stage.description}</p>

              {/* Active/Complete stage output */}
              {(stage.status === 'active' || stage.status === 'complete') && stage.output && (
                <div className="mt-2 bg-[#0A0A0A] border border-[#262626] rounded-lg p-3 max-h-[200px] overflow-y-auto">
                  <pre className="text-[12px] text-[#A3A3A3] whitespace-pre-wrap font-sans leading-relaxed">
                    {stage.output}
                  </pre>
                </div>
              )}

              {/* Error state */}
              {stage.status === 'error' && (
                <div className="mt-2 flex items-center gap-2">
                  <p className="text-[12px] text-[#ef4444]">{stage.error}</p>
                  {onRetry && (
                    <button
                      onClick={() => onRetry(index)}
                      className="text-[12px] font-medium text-[#8b5cf6] hover:text-[#a78bfa] transition-colors"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
