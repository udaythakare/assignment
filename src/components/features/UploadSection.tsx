"use client";

import { useRef, useState } from "react";
import { CloudUpload, FileText } from "lucide-react";

type UploadStage = "idle" | "uploading" | "processing";

interface UploadSectionProps {
  onSelectFile: (file: File) => void;
  stage: UploadStage;
  progress: number;
  pendingFileName: string | null;
}

export default function UploadSection({
  onSelectFile,
  stage,
  progress,
  pendingFileName,
}: UploadSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const pickFile = (file?: File) => {
    if (!file || stage !== "idle") {
      return;
    }
    onSelectFile(file);
  };

  const statusLabel =
    stage === "uploading"
      ? "Uploading document..."
      : stage === "processing"
      ? "Analyzing PDF..."
      : "";

  return (
    <div className="panel-surface h-full min-h-[360px] p-5 sm:min-h-[420px] sm:p-8 lg:min-h-0 flex flex-col overflow-hidden">
      <div className="panel-title mb-5">Upload PDF</div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => stage === "idle" && inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (stage === "idle") {
            setDragActive(true);
          }
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          pickFile(event.dataTransfer.files?.[0]);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (stage === "idle") {
              inputRef.current?.click();
            }
          }
        }}
        className={`relative min-h-0 flex-1 overflow-y-auto rounded-2xl border border-dashed px-6 py-8 sm:px-10 sm:py-12 text-center transition-all ${
          dragActive
            ? "border-blue-500 bg-blue-50"
            : "border-slate-300 bg-gradient-to-b from-slate-50 to-white"
        } ${stage !== "idle" ? "cursor-wait" : "cursor-pointer"}`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,application/pdf"
          onChange={(event) => {
            pickFile(event.target.files?.[0]);
            event.currentTarget.value = "";
          }}
        />

        {stage === "idle" ? (
          <div className="fade-in-up max-w-sm mx-auto flex flex-col items-center">
            <div className="w-20 h-20 rounded-3xl bg-white border border-slate-200 shadow-sm flex items-center justify-center">
              <CloudUpload size={34} className="text-blue-600" />
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-slate-900">
              Upload your PDF
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Drag and drop a PDF here, or click to browse.
            </p>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                inputRef.current?.click();
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <FileText size={16} />
              Select File
            </button>
            <p className="mt-5 text-xs text-slate-500">
              Supports PDF up to 20MB.
            </p>
          </div>
        ) : (
          <div className="max-w-sm mx-auto flex flex-col items-center gap-5 fade-in-up">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center">
              <FileText size={28} className="text-blue-700" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-700 break-all">
                {pendingFileName}
              </div>
              <p className="mt-2 text-sm text-slate-500">{statusLabel}</p>
            </div>
            <div className="w-full">
              <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${Math.max(5, Math.round(progress))}%` }}
                />
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-500">
                {Math.round(progress)}%
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
