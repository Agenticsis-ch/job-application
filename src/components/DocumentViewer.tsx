import React, { useState } from 'react';
import { Copy, Check, Pencil, Eye } from 'lucide-react';
import { copyToClipboard } from '../lib/export';

interface Props {
  title: string;
  content: string;
  onChange: (content: string) => void;
}

export const DocumentViewer: React.FC<Props> = ({ title, content, onChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyToClipboard(content);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-[#141414] border border-[#262626] rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#262626]">
        <h3 className="text-[14px] font-semibold text-[#F5F5F5]">{title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              isEditing
                ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]'
                : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
            }`}
          >
            {isEditing ? <><Eye size={12} /> Preview</> : <><Pencil size={12} /> Edit</>}
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors"
          >
            {copied ? <><Check size={12} className="text-[#84cc16]" /> Copied</> : <><Copy size={12} /> Copy</>}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 max-h-[500px] overflow-y-auto">
        {isEditing ? (
          <textarea
            value={content}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-h-[400px] bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-[13px] text-[#F5F5F5] font-mono leading-relaxed focus:outline-none focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 resize-none"
          />
        ) : (
          <div className="text-[13px] text-[#F5F5F5] leading-relaxed whitespace-pre-wrap">
            {content}
          </div>
        )}
      </div>
    </div>
  );
};
