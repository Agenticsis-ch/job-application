import React, { useCallback, useState } from 'react';
import { ArrowRight, Link, Type } from 'lucide-react';
import { FileUpload } from '../FileUpload';
import { parseFile, readImageAsBase64 } from '../../lib/file-parsers';
import type { UserInputs, UploadedFile } from '../../types';

interface Props {
  inputs: UserInputs;
  onUpdate: (updates: Partial<UserInputs>) => void;
  onNext: () => void;
}

export const InputStep: React.FC<Props> = ({ inputs, onUpdate, onNext }) => {
  const [fileError, setFileError] = useState<string | null>(null);
  const [jobInputMode, setJobInputMode] = useState<'text' | 'url'>('text');

  const handleDocFile = useCallback(
    async (file: File): Promise<UploadedFile> => {
      const content = await parseFile(file);
      return { name: file.name, type: file.type, content };
    },
    []
  );

  const handleImageFile = useCallback(
    async (file: File): Promise<UploadedFile> => {
      const preview = await readImageAsBase64(file);
      return { name: file.name, type: file.type, content: '', preview };
    },
    []
  );

  const cvContent = inputs.cv?.content || inputs.cvText;
  const jobContent = inputs.jobPosting || inputs.jobPostingUrl;
  const canProceed = cvContent.trim().length > 0 && jobContent.trim().length > 0;

  return (
    <div className="space-y-6">
      <div className="text-center mb-2">
        <h2 className="text-[20px] font-bold text-[#F5F5F5] mb-1">Your Information</h2>
        <p className="text-[13px] text-[#A3A3A3]">
          Upload your documents and provide the job posting. At minimum, a CV and job posting are required.
        </p>
      </div>

      {fileError && (
        <div className="bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-lg px-4 py-3">
          <p className="text-[13px] text-[#ef4444]">{fileError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column: File uploads */}
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              CV / Resume <span className="text-[#ef4444]">*</span>
            </label>
            <FileUpload
              label="PDF, DOCX, or TXT"
              accept=".pdf,.docx,.doc,.txt,.md"
              file={inputs.cv}
              onFile={(f) => onUpdate({ cv: f })}
              onClear={() => onUpdate({ cv: null })}
              onError={setFileError}
              parseFile={handleDocFile}
            />
            <div className="mt-2">
              <p className="text-[11px] text-[#A3A3A3] mb-1">Or paste your CV here:</p>
              <textarea
                value={inputs.cvText}
                onChange={(e) => onUpdate({ cvText: e.target.value })}
                placeholder="Paste your CV content..."
                rows={4}
                className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 resize-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              Cover Letter Example
            </label>
            <p className="text-[11px] text-[#A3A3A3] mb-2">
              A sample of your writing style helps the AI match your voice
            </p>
            <FileUpload
              label="PDF, DOCX, or TXT"
              accept=".pdf,.docx,.doc,.txt,.md"
              file={inputs.coverLetter}
              onFile={(f) => onUpdate({ coverLetter: f })}
              onClear={() => onUpdate({ coverLetter: null })}
              onError={setFileError}
              parseFile={handleDocFile}
            />
            <div className="mt-2">
              <textarea
                value={inputs.coverLetterText}
                onChange={(e) => onUpdate({ coverLetterText: e.target.value })}
                placeholder="Or paste a cover letter example..."
                rows={3}
                className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 resize-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              Photo
            </label>
            <FileUpload
              label="JPG, PNG (for application documents)"
              accept="image/*"
              file={inputs.photo}
              onFile={(f) => onUpdate({ photo: f })}
              onClear={() => onUpdate({ photo: null })}
              onError={setFileError}
              parseFile={handleImageFile}
            />
          </div>
        </div>

        {/* Right column: Text inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              Job Posting <span className="text-[#ef4444]">*</span>
            </label>
            <div className="flex gap-2 mb-2">
              <button
                onClick={() => setJobInputMode('text')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                  jobInputMode === 'text'
                    ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]'
                    : 'bg-[#262626] text-[#A3A3A3] hover:text-[#F5F5F5]'
                }`}
              >
                <Type size={14} /> Paste text
              </button>
              <button
                onClick={() => setJobInputMode('url')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                  jobInputMode === 'url'
                    ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]'
                    : 'bg-[#262626] text-[#A3A3A3] hover:text-[#F5F5F5]'
                }`}
              >
                <Link size={14} /> Paste URL
              </button>
            </div>
            {jobInputMode === 'text' ? (
              <textarea
                value={inputs.jobPosting}
                onChange={(e) => onUpdate({ jobPosting: e.target.value })}
                placeholder="Paste the full job description here..."
                rows={8}
                className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 resize-none"
              />
            ) : (
              <>
                <input
                  type="url"
                  value={inputs.jobPostingUrl}
                  onChange={(e) => onUpdate({ jobPostingUrl: e.target.value })}
                  placeholder="https://company.com/careers/role..."
                  className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2.5 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30"
                />
                <p className="text-[11px] text-[#A3A3A3] mt-1">
                  Tip: For best results, copy and paste the full job description text instead of just a URL
                </p>
              </>
            )}
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              LinkedIn URL
            </label>
            <input
              type="url"
              value={inputs.linkedinUrl}
              onChange={(e) => onUpdate({ linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/your-profile"
              className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2.5 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30"
            />
          </div>

          <div>
            <label className="block text-[14px] font-semibold text-[#F5F5F5] mb-2">
              Additional Information
            </label>
            <textarea
              value={inputs.additionalText}
              onChange={(e) => onUpdate({ additionalText: e.target.value })}
              placeholder="Anything else the AI should know: certifications, portfolio links, specific achievements, career goals..."
              rows={5}
              className="w-full bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-[13px] text-[#F5F5F5] placeholder-[#A3A3A3]/50 focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 resize-none"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          onClick={onNext}
          disabled={!canProceed}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-[14px] font-semibold transition-colors ${
            canProceed
              ? 'bg-[#8b5cf6] text-white hover:bg-[#7c3aed]'
              : 'bg-[#262626] text-[#A3A3A3] cursor-not-allowed'
          }`}
        >
          Next <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
