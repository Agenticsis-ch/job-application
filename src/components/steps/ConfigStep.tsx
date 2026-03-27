import React from 'react';
import { ArrowLeft, Sparkles, FileText, Globe, Palette } from 'lucide-react';
import type { ApplicationConfig } from '../../types';

interface Props {
  config: ApplicationConfig;
  onUpdate: (updates: Partial<ApplicationConfig>) => void;
  onBack: () => void;
  onGenerate: () => void;
  hasApiKey: boolean;
  onOpenSettings: () => void;
}

const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'German', label: 'Deutsch (German)' },
  { value: 'Spanish', label: 'Espanol (Spanish)' },
  { value: 'French', label: 'Francais (French)' },
  { value: 'Italian', label: 'Italiano (Italian)' },
  { value: 'Portuguese', label: 'Portugues (Portuguese)' },
];

const STYLES = [
  { value: 'professional', label: 'Professional / Corporate', description: 'Formal, structured, results-focused' },
  { value: 'creative', label: 'Creative / Modern', description: 'Bold, personality-driven, energetic' },
  { value: 'academic', label: 'Academic', description: 'Scholarly, research-focused, precise' },
  { value: 'executive', label: 'Executive', description: 'Strategic, leadership-focused, high-level' },
];

const FORMATS: Array<{ value: 'text' | 'html' | 'pdf'; label: string; description: string }> = [
  { value: 'text', label: 'Plain Text', description: 'Simple .txt download' },
  { value: 'html', label: 'Formatted HTML', description: 'Styled document with layout' },
  { value: 'pdf', label: 'PDF Document', description: 'Print-ready PDF download' },
];

export const ConfigStep: React.FC<Props> = ({
  config,
  onUpdate,
  onBack,
  onGenerate,
  hasApiKey,
  onOpenSettings,
}) => {
  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center mb-2">
        <h2 className="text-[20px] font-bold text-[#F5F5F5] mb-1">Configure Output</h2>
        <p className="text-[13px] text-[#A3A3A3]">
          Choose the language, style, and format for your application materials.
        </p>
      </div>

      {/* Language */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={16} className="text-[#8b5cf6]" />
          <label className="text-[14px] font-semibold text-[#F5F5F5]">Language</label>
        </div>
        <select
          value={config.language}
          onChange={(e) => onUpdate({ language: e.target.value })}
          className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2.5 text-[14px] text-[#F5F5F5] focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Style */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <Palette size={16} className="text-[#8b5cf6]" />
          <label className="text-[14px] font-semibold text-[#F5F5F5]">Style / Tone</label>
        </div>
        <div className="space-y-2">
          {STYLES.map((style) => (
            <label
              key={style.value}
              className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                config.style === style.value
                  ? 'bg-[#8b5cf6]/10 border border-[#8b5cf6]/30'
                  : 'bg-[#0A0A0A] border border-[#262626] hover:border-[#8b5cf6]/20'
              }`}
            >
              <input
                type="radio"
                name="style"
                value={style.value}
                checked={config.style === style.value}
                onChange={() => onUpdate({ style: style.value })}
                className="mt-0.5 accent-[#8b5cf6]"
              />
              <div>
                <p className="text-[13px] font-medium text-[#F5F5F5]">{style.label}</p>
                <p className="text-[11px] text-[#A3A3A3]">{style.description}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Output Format */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <FileText size={16} className="text-[#8b5cf6]" />
          <label className="text-[14px] font-semibold text-[#F5F5F5]">Output Format</label>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {FORMATS.map((fmt) => (
            <button
              key={fmt.value}
              onClick={() => onUpdate({ outputFormat: fmt.value })}
              className={`p-3 rounded-lg text-center transition-colors ${
                config.outputFormat === fmt.value
                  ? 'bg-[#8b5cf6]/10 border border-[#8b5cf6]/30'
                  : 'bg-[#0A0A0A] border border-[#262626] hover:border-[#8b5cf6]/20'
              }`}
            >
              <p className="text-[12px] font-medium text-[#F5F5F5]">{fmt.label}</p>
              <p className="text-[10px] text-[#A3A3A3] mt-0.5">{fmt.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-[14px] font-medium text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors"
        >
          <ArrowLeft size={16} /> Back
        </button>

        {hasApiKey ? (
          <button
            onClick={onGenerate}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-[14px] font-semibold bg-[#84cc16] text-[#0A0A0A] hover:bg-[#65a30d] transition-colors"
          >
            <Sparkles size={16} /> Generate Application
          </button>
        ) : (
          <button
            onClick={onOpenSettings}
            className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-[14px] font-semibold bg-[#8b5cf6] text-white hover:bg-[#7c3aed] transition-colors"
          >
            Add API Key to Generate
          </button>
        )}
      </div>
    </div>
  );
};
