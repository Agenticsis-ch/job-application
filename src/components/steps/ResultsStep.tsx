import React, { useState } from 'react';
import { Download, RotateCcw, FileText, Mail } from 'lucide-react';
import { DocumentViewer } from '../DocumentViewer';
import { exportDocument } from '../../lib/export';
import type { PipelineResult, ApplicationConfig } from '../../types';

type ExportFormat = 'text' | 'html' | 'pdf';

interface Props {
  result: PipelineResult;
  config: ApplicationConfig;
  photo?: string;
  onUpdateLetter: (content: string) => void;
  onUpdateCv: (content: string) => void;
  onStartOver: () => void;
}

export const ResultsStep: React.FC<Props> = ({
  result,
  config,
  photo,
  onUpdateLetter,
  onUpdateCv,
  onStartOver,
}) => {
  const [activeTab, setActiveTab] = useState<'letter' | 'cv'>('letter');
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>(config.outputFormat);
  const [exportError, setExportError] = useState<string | null>(null);

  const handleExport = async (type: 'letter' | 'cv') => {
    setIsExporting(true);
    setExportError(null);
    try {
      const content = type === 'letter' ? result.motivationLetter : result.optimizedCv;
      const title = type === 'letter' ? 'Motivation Letter' : 'Optimized CV';
      const filename = type === 'letter' ? 'motivation-letter' : 'optimized-cv';
      await exportDocument(content, exportFormat, filename, title, photo);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Export failed. Please try again.');
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAll = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      await exportDocument(result.motivationLetter, exportFormat, 'motivation-letter', 'Motivation Letter', photo);
      await new Promise((r) => setTimeout(r, 500));
      await exportDocument(result.optimizedCv, exportFormat, 'optimized-cv', 'Optimized CV', photo);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : 'Export failed. Please try again.');
      console.error('Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const formatLabel = exportFormat === 'text' ? 'TXT' : exportFormat === 'html' ? 'HTML' : 'PDF';

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="text-center mb-2">
        <h2 className="text-[20px] font-bold text-[#F5F5F5] mb-1">Your Application is Ready</h2>
        <p className="text-[13px] text-[#A3A3A3]">
          Review, edit, and export your tailored application materials.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-[#141414] border border-[#262626] rounded-xl p-1">
        <button
          onClick={() => setActiveTab('letter')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors ${
            activeTab === 'letter'
              ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]'
              : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
          }`}
        >
          <Mail size={14} /> Motivation Letter
        </button>
        <button
          onClick={() => setActiveTab('cv')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-colors ${
            activeTab === 'cv'
              ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]'
              : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
          }`}
        >
          <FileText size={14} /> Optimized CV
        </button>
      </div>

      {/* Document viewer */}
      {activeTab === 'letter' ? (
        <DocumentViewer
          title="Motivation Letter"
          content={result.motivationLetter}
          onChange={onUpdateLetter}
        />
      ) : (
        <DocumentViewer
          title="Optimized CV"
          content={result.optimizedCv}
          onChange={onUpdateCv}
        />
      )}

      {/* Export bar */}
      <div className="bg-[#141414] border border-[#262626] rounded-xl p-4 space-y-3">
        {exportError && (
          <div className="bg-[#ef4444]/10 border border-[#ef4444]/30 rounded-lg px-3 py-2">
            <p className="text-[12px] text-[#ef4444]">{exportError}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-[#A3A3A3]">Format:</span>
            {(['text', 'html', 'pdf'] as ExportFormat[]).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setExportFormat(fmt)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase transition-colors ${
                  exportFormat === fmt
                    ? 'bg-[#8b5cf6]/20 text-[#8b5cf6] border border-[#8b5cf6]/30'
                    : 'bg-[#262626] text-[#A3A3A3] border border-transparent hover:text-[#F5F5F5]'
                }`}
              >
                {fmt === 'text' ? 'TXT' : fmt.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="h-4 w-px bg-[#262626] hidden sm:block" />
          <button
            onClick={() => handleExport('letter')}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#8b5cf6] text-white hover:bg-[#7c3aed] transition-colors disabled:opacity-50"
          >
            <Download size={12} /> Motivation Letter
          </button>
          <button
            onClick={() => handleExport('cv')}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#8b5cf6] text-white hover:bg-[#7c3aed] transition-colors disabled:opacity-50"
          >
            <Download size={12} /> Optimized CV
          </button>
          <button
            onClick={handleExportAll}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#84cc16] text-[#0A0A0A] hover:bg-[#65a30d] transition-colors disabled:opacity-50"
          >
            <Download size={12} /> Download All
          </button>
        </div>
        <p className="text-[11px] text-[#A3A3A3]/60">
          {exportFormat === 'text' && 'Plain text without formatting.'}
          {exportFormat === 'html' && 'Styled HTML with bold text, headers, and layout. Opens in any browser.'}
          {exportFormat === 'pdf' && 'Formatted PDF document ready to attach to your application.'}
        </p>
      </div>

      {/* Start over */}
      <div className="flex justify-center pt-2">
        <button
          onClick={onStartOver}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors"
        >
          <RotateCcw size={14} /> Start Over
        </button>
      </div>
    </div>
  );
};
