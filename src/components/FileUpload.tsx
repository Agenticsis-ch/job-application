import React, { useRef, useState, useCallback } from 'react';
import { Upload, X, FileText, Image, Loader2 } from 'lucide-react';
import type { UploadedFile } from '../types';

interface Props {
  label: string;
  accept: string;
  file: UploadedFile | null;
  onFile: (file: UploadedFile) => void;
  onClear: () => void;
  onError?: (error: string) => void;
  parseFile: (file: File) => Promise<UploadedFile>;
}

export const FileUpload: React.FC<Props> = ({
  label,
  accept,
  file,
  onFile,
  onClear,
  onError,
  parseFile,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = useCallback(
    async (f: File) => {
      if (f.size > 10 * 1024 * 1024) {
        onError?.('File is too large (max 10MB). Please use a smaller file or paste text instead.');
        return;
      }
      setIsLoading(true);
      try {
        const parsed = await parseFile(f);
        onFile(parsed);
      } catch (err) {
        onError?.(err instanceof Error ? err.message : 'Failed to read file.');
      } finally {
        setIsLoading(false);
      }
    },
    [parseFile, onFile, onError]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
      if (inputRef.current) inputRef.current.value = '';
    },
    [handleFile]
  );

  if (file) {
    return (
      <div className="bg-[#141414] border border-[#262626] rounded-lg p-3 flex items-center gap-3">
        {file.preview ? (
          <img
            src={file.preview}
            alt="Preview"
            className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
          />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-[#8b5cf6]/10 flex items-center justify-center flex-shrink-0">
            <FileText size={18} className="text-[#8b5cf6]" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="text-[13px] text-[#F5F5F5] font-medium truncate">{file.name}</p>
          <p className="text-[11px] text-[#A3A3A3]">
            {file.content.length > 100
              ? `${file.content.slice(0, 80)}...`
              : file.content || 'Image uploaded'}
          </p>
        </div>
        <button
          onClick={onClear}
          className="text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors flex-shrink-0"
          aria-label="Remove file"
        >
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
        isDragging
          ? 'border-[#8b5cf6] bg-[#8b5cf6]/5'
          : 'border-[#262626] hover:border-[#8b5cf6]/50 bg-[#141414]'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      {isLoading ? (
        <div className="flex flex-col items-center gap-2 py-2">
          <Loader2 size={24} className="text-[#8b5cf6] animate-spin" />
          <p className="text-[12px] text-[#A3A3A3]">Reading file...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-2">
          {accept.includes('image') ? (
            <Image size={24} className="text-[#A3A3A3]" />
          ) : (
            <Upload size={24} className="text-[#A3A3A3]" />
          )}
          <p className="text-[13px] text-[#A3A3A3]">
            <span className="text-[#8b5cf6] font-medium">Click to upload</span> or drag and drop
          </p>
          <p className="text-[11px] text-[#A3A3A3]/60">{label}</p>
        </div>
      )}
    </div>
  );
};
