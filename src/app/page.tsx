"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, X } from "lucide-react";
import UploadSection from "@/components/features/UploadSection";
import HistorySidebar, { type HistoryItem } from "@/components/features/HistorySidebar";
import ResultDisplay from "@/components/features/ResultDisplay";

type UploadStage = "idle" | "uploading" | "processing";

interface AnalysisResponse {
  analysis_id?: string;
  analysis?: string;
  query?: string;
  file_processed?: string;
  llm_fallback?: boolean;
}

interface AnalysisRecord {
  id: string;
  filename: string;
  query: string;
  status: string;
  analysis: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

interface AnalysisListResponse {
  items?: AnalysisRecord[];
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const DEFAULT_QUERY =
  "Summarize this financial PDF and identify key insights for a quick review.";

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data?.detail === "string") {
      return data.detail;
    }
    if (typeof data?.message === "string") {
      return data.message;
    }
  } catch {
    // Ignore JSON parsing failure.
  }

  return `Request failed (${response.status})`;
}

async function requestAnalysis(file: File): Promise<AnalysisResponse> {
  const body = new FormData();
  body.append("file", file);
  body.append("query", DEFAULT_QUERY);

  const response = await fetch("http://localhost:8000/analyze", {
    method: "POST",
    body,
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json();
}

async function requestHistory(limit = 50): Promise<AnalysisRecord[]> {
  const response = await fetch(`http://localhost:8000/analyses?limit=${limit}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  const payload = (await response.json()) as AnalysisListResponse;
  return Array.isArray(payload.items) ? payload.items : [];
}

async function requestHistoryItem(id: string): Promise<AnalysisRecord> {
  const response = await fetch(`http://localhost:8000/analyses/${id}`);
  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json();
}

function toHistoryItem(item: AnalysisRecord): HistoryItem {
  return {
    id: item.id,
    filename: item.filename,
    status: item.status,
    created_at: item.created_at,
    query: item.query,
  };
}

function toResultRecord(item: AnalysisRecord) {
  return {
    id: item.id,
    filename: item.filename,
    query: item.query,
    status: item.status,
    content: item.analysis ?? item.error ?? "",
    createdAt: item.created_at,
  };
}

export default function Home() {
  const [uploadStage, setUploadStage] = useState<UploadStage>("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [pendingFileName, setPendingFileName] = useState<string | null>(null);

  const [historyItems, setHistoryItems] = useState<AnalysisRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [activeAnalysisId, setActiveAnalysisId] = useState<string | null>(null);
  const [activeAnalysis, setActiveAnalysis] = useState<AnalysisRecord | null>(null);
  const [activeLoading, setActiveLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const isDocumentPreparing = uploadStage !== "idle";
  const activeAnalysisIdRef = useRef<string | null>(null);

  useEffect(() => {
    activeAnalysisIdRef.current = activeAnalysisId;
  }, [activeAnalysisId]);

  const loadHistory = useCallback(async (preferredId?: string) => {
    setHistoryLoading(true);

    try {
      const items = await requestHistory();
      setHistoryItems(items);

      const target = preferredId
        ? items.find((item) => item.id === preferredId) ?? items[0]
        : items[0];

      if (!target) {
        setActiveAnalysisId(null);
        setActiveAnalysis(null);
        return;
      }

      if (!activeAnalysisIdRef.current || preferredId) {
        setActiveAnalysisId(target.id);
        setActiveAnalysis(target);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to load upload history.";
      setError(message);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const handleUpload = async (file: File) => {
    if (uploadStage !== "idle") {
      return;
    }

    const extension = file.name.toLowerCase().split(".").pop() ?? "";
    if (extension !== "pdf") {
      setError("Only PDF files are supported.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File is too large. The maximum supported size is 20MB.");
      return;
    }

    setError(null);
    setPendingFileName(file.name);
    setUploadStage("uploading");
    setUploadProgress(6);

    let localStage: UploadStage = "uploading";
    const ticker = window.setInterval(() => {
      setUploadProgress((prev) => {
        const next =
          localStage === "uploading"
            ? Math.min(prev + 7, 58)
            : Math.min(prev + 3, 92);

        if (next >= 58 && localStage === "uploading") {
          localStage = "processing";
          setUploadStage("processing");
        }

        return next;
      });
    }, 240);

    try {
      const payload = await requestAnalysis(file);
      const now = new Date().toISOString();
      const createdRecord: AnalysisRecord = {
        id: payload.analysis_id ?? `${Date.now()}`,
        filename: payload.file_processed || file.name,
        query: payload.query || DEFAULT_QUERY,
        status: payload.llm_fallback ? "completed_fallback" : "completed",
        analysis: payload.analysis?.trim() || "No output generated.",
        error: null,
        created_at: now,
        updated_at: now,
      };

      setActiveAnalysisId(createdRecord.id);
      setActiveAnalysis(createdRecord);
      setHistoryItems((prev) => [createdRecord, ...prev.filter((item) => item.id !== createdRecord.id)]);

      setUploadStage("processing");
      setUploadProgress(100);
      setPendingFileName(null);

      await loadHistory(createdRecord.id);
      window.setTimeout(() => {
        setUploadStage("idle");
        setUploadProgress(0);
      }, 300);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to analyze this PDF.";
      setError(message);
      setPendingFileName(null);
      setUploadStage("idle");
      setUploadProgress(0);
    } finally {
      window.clearInterval(ticker);
    }
  };

  const handleOpenHistoryItem = async (id: string) => {
    if (id === activeAnalysisId && activeAnalysis) {
      return;
    }

    setError(null);
    setActiveAnalysisId(id);
    setActiveLoading(true);

    try {
      const item = await requestHistoryItem(id);
      setActiveAnalysis(item);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to open this analysis.";
      setError(message);
    } finally {
      setActiveLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-var(--header-h))] px-3 py-3 sm:px-4 sm:py-4 lg:h-[calc(100vh-var(--header-h))]">
      {error && (
        <div className="fixed top-[calc(var(--header-h)+10px)] left-1/2 z-50 w-[min(680px,94vw)] -translate-x-1/2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 shadow-sm">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <p className="flex-1 text-sm font-medium text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-rose-400 hover:text-rose-600"
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto h-full max-w-[1450px] grid min-h-0 gap-3 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="min-h-0 flex flex-col gap-3">
          <div className="min-h-0 lg:h-[46%]">
            <UploadSection
              onSelectFile={(file) => void handleUpload(file)}
              stage={uploadStage}
              progress={uploadProgress}
              pendingFileName={pendingFileName}
            />
          </div>

          <div className="min-h-0 lg:h-[54%]">
            <HistorySidebar
              items={historyItems.map(toHistoryItem)}
              activeId={activeAnalysisId}
              isLoading={historyLoading}
              onSelect={(id) => void handleOpenHistoryItem(id)}
              onRefresh={() => void loadHistory(activeAnalysisId ?? undefined)}
            />
          </div>
        </section>

        <section className="min-h-0">
          <ResultDisplay
            record={activeAnalysis ? toResultRecord(activeAnalysis) : null}
            isLoading={activeLoading}
            isDocumentPreparing={isDocumentPreparing}
          />
        </section>
      </div>
    </div>
  );
}
