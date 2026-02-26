"use client";

import { Clock3, FileText, Loader2, RefreshCcw } from "lucide-react";

export interface HistoryItem {
  id: string;
  filename: string;
  status: string;
  created_at: string;
  query: string;
}

interface HistorySidebarProps {
  items: HistoryItem[];
  activeId: string | null;
  isLoading: boolean;
  onSelect: (id: string) => void;
  onRefresh: () => void;
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }
  return date.toLocaleString();
}

function getStatusLabel(status: string): string {
  if (status === "completed") {
    return "Completed";
  }
  if (status === "completed_fallback") {
    return "Completed (Fallback)";
  }
  if (status === "failed") {
    return "Failed";
  }
  if (status === "pending") {
    return "Pending";
  }
  return status;
}

export default function HistorySidebar({
  items,
  activeId,
  isLoading,
  onSelect,
  onRefresh,
}: HistorySidebarProps) {
  const hasItems = items.length > 0;

  return (
    <div className="panel-surface h-full min-h-[320px] lg:min-h-0 flex flex-col overflow-hidden w-full">
        <header className="border-b border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
              <Clock3 className="text-slate-700 w-full h-auto object-cover p-2.5 md:p-3" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="panel-title text-base md:text-lg">Upload History</h2>
              <p className="text-xs md:text-sm text-slate-600 truncate">
                {hasItems ? `${items.length} saved analyses` : "No uploads yet"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="w-full md:w-auto shrink-0 flex items-center justify-center md:justify-start gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:text-blue-700 disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCcw size={16} />}
            <span>Refresh</span>
          </button>
        </header>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 md:p-4">
          {!hasItems && !isLoading ? (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-center px-4">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                <FileText className="text-slate-500 w-full h-auto object-cover p-4 md:p-5" />
              </div>
              <div className="max-w-[200px] md:max-w-sm">
                <p className="text-sm md:text-base font-semibold text-slate-700">
                  Upload a PDF to create your first analysis
                </p>
              </div>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => {
                const isActive = item.id === activeId;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelect(item.id)}
                      className={`w-full rounded-xl border p-3 md:p-4 text-left transition flex flex-col md:flex-row gap-3 md:gap-4 md:items-start ${isActive
                          ? "border-blue-300 bg-blue-50 ring-1 ring-blue-300"
                          : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                        }`}
                    >
                      <div className="flex-1 min-w-0 flex flex-col gap-1 md:gap-1.5 w-full">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <h3 className="text-sm md:text-base font-semibold text-slate-800 break-words">
                            {item.filename}
                          </h3>
                          <div className="flex sm:hidden shrink-0 items-start self-start">
                            <span
                              className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "completed"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : item.status === "failed"
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-700"
                                }`}
                            >
                              {getStatusLabel(item.status)}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500">
                          {formatDate(item.created_at)}
                        </p>
                        <p className="text-xs md:text-sm text-slate-600 break-words mt-1 line-clamp-2 md:line-clamp-none">
                          {item.query}
                        </p>
                      </div>

                      <div className="hidden sm:flex shrink-0 items-start self-start">
                        <span
                          className={`shrink-0 inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "completed"
                              ? "bg-emerald-100 text-emerald-700"
                              : item.status === "failed"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                        >
                          {getStatusLabel(item.status)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {isLoading && (
          <footer className="border-t border-slate-200 bg-slate-50/50 p-3 md:p-4 shrink-0">
            <div className="flex items-center justify-between gap-3 text-xs md:text-sm text-slate-500">
              <div className="flex items-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                <span>Updating history...</span>
              </div>
            </div>
          </footer>
        )}
    </div>
  );
}
