"use client";

import ReactMarkdown from "react-markdown";
import { Bot, CircleAlert, Loader2, Sparkles } from "lucide-react";

interface AnalysisRecord {
  id: string;
  filename: string;
  query: string;
  status: string;
  content: string;
  createdAt: string;
}

interface ResultDisplayProps {
  record: AnalysisRecord | null;
  isLoading: boolean;
  isDocumentPreparing: boolean;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }
  return date.toLocaleString();
}

export default function ResultDisplay({
  record,
  isLoading,
  isDocumentPreparing,
}: ResultDisplayProps) {
  return (
    <div className="panel-surface h-full min-h-[360px] sm:min-h-[420px] lg:min-h-0 flex flex-col overflow-hidden">
      <div className="border-b border-slate-200 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="panel-title">Analysis Output</p>
          <p className="truncate text-sm text-slate-600">
            {record ? record.filename : "Upload a PDF to generate output"}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-600">
              <Loader2 size={16} className="animate-spin" />
              Loading analysis...
            </div>
          </div>
        ) : !record ? (
          <div className="h-full flex items-center justify-center px-6 text-center">
            <div className="max-w-sm">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                <Bot size={30} className="text-slate-500" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-800">
                {isDocumentPreparing
                  ? "Analyzing your PDF..."
                  : "Upload a PDF or open one from history."}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                {isDocumentPreparing
                  ? "Output will appear automatically once processing finishes."
                  : "The saved analysis output will be shown here for reading."}
              </p>
            </div>
          </div>
        ) : record.status === "failed" ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 flex items-start gap-2">
            <CircleAlert size={16} className="shrink-0 mt-0.5" />
            <p className="text-sm">
              This run failed. Upload the PDF again to retry.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Generated
              </p>
              <p className="mt-1 text-sm text-slate-700">{formatDate(record.createdAt)}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Query
              </p>
              <p className="mt-1 text-sm text-slate-700">{record.query}</p>
            </div>

            <div className="flex items-start gap-2.5">
              <div className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-slate-900 text-white grid place-items-center">
                <Sparkles size={14} />
              </div>
              <div className="max-w-full rounded-2xl rounded-bl-md bg-slate-100 px-4 py-3 text-slate-700">
                <div className="text-sm leading-relaxed space-y-3 break-words">
                  <ReactMarkdown>{record.content || "No analysis output available."}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
