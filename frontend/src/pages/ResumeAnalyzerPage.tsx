import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import Card from "../components/Card";
import type { Resume } from "../types";

export default function ResumeAnalyzerPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selected, setSelected] = useState<Resume | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadResumes();
  }, []);

  async function loadResumes() {
    const { data } = await api.get<Resume[]>("/resumes");
    setResumes(data);
    if (data.length && !selected) setSelected(data[0]);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    const formData = new FormData();
    formData.append("resume", file);

    try {
      const { data } = await api.post<Resume>("/resumes/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResumes((prev) => [data, ...prev]);
      setSelected(data);
    } catch (err: any) {
      setError(err.response?.data?.error?.message ?? "Upload failed. Try a different PDF.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Resume Analyzer</h1>
          <p className="text-slate-500 text-sm mt-1">Upload a PDF to get an ATS score, missing skills, and concrete suggestions.</p>
        </div>
        <label className="cursor-pointer rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700">
          {uploading ? "Analyzing…" : "Upload resume"}
          <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handleFileChange} disabled={uploading} className="hidden" />
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-4 space-y-2">
          {resumes.length === 0 && (
            <Card>
              <p className="text-sm text-slate-500">No resumes yet. Upload your first PDF to get started.</p>
            </Card>
          )}
          {resumes.map((r) => (
            <button
              key={r.id}
              onClick={() => setSelected(r)}
              className={`w-full text-left rounded-xl border p-4 transition-colors ${
                selected?.id === r.id
                  ? "border-brand-500 bg-brand-50 dark:bg-brand-900/30"
                  : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
              }`}
            >
              <div className="font-medium text-sm truncate">{r.fileName}</div>
              <div className="text-xs text-slate-500 mt-1">
                {new Date(r.createdAt).toLocaleDateString()} · ATS {r.atsScore ?? "—"}/100
              </div>
            </button>
          ))}
        </div>

        <div className="col-span-8 space-y-4">
          {selected ? (
            <>
              <Card>
                <div className="flex items-center gap-6">
                  <ScoreRing score={selected.atsScore ?? 0} />
                  <div>
                    <div className="text-sm text-slate-500">ATS Score</div>
                    <div className="text-3xl font-semibold">{selected.atsScore ?? "—"}/100</div>
                    <div className="text-xs text-slate-500 mt-1">Viewed {selected.views} time{selected.views === 1 ? "" : "s"}</div>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card title="Keywords found">
                  <TagList items={selected.keywords} tone="positive" empty="No strong keywords detected yet." />
                </Card>
                <Card title="Missing skills">
                  <TagList items={selected.missingSkills} tone="warning" empty="No obvious gaps detected." />
                </Card>
              </div>

              <Card title="Suggestions">
                <ul className="space-y-2 text-sm">
                  {selected.suggestions.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-brand-500">→</span>
                      <span>{s}</span>
                    </li>
                  ))}
                  {selected.suggestions.length === 0 && <p className="text-slate-500">No suggestions returned.</p>}
                </ul>
              </Card>

              <Card title="Grammar issues">
                <ul className="space-y-2 text-sm">
                  {selected.grammarIssues.map((g, i) => (
                    <li key={i} className="border-l-2 border-amber-400 pl-3">
                      <div>{g.message}</div>
                      <div className="text-slate-500 text-xs mt-0.5">Suggestion: {g.suggestion}</div>
                    </li>
                  ))}
                  {selected.grammarIssues.length === 0 && <p className="text-slate-500">No grammar issues found.</p>}
                </ul>
              </Card>
            </>
          ) : (
            <Card>
              <p className="text-sm text-slate-500">Select or upload a resume to see its analysis.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const color = score >= 75 ? "#16a34a" : score >= 50 ? "#d97706" : "#dc2626";
  const circumference = 2 * Math.PI * 28;
  const offset = circumference - (score / 100) * circumference;
  return (
    <svg width="72" height="72" viewBox="0 0 72 72">
      <circle cx="36" cy="36" r="28" fill="none" stroke="currentColor" className="text-slate-200 dark:text-slate-800" strokeWidth="8" />
      <circle
        cx="36"
        cy="36"
        r="28"
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
    </svg>
  );
}

function TagList({ items, tone, empty }: { items: string[]; tone: "positive" | "warning"; empty: string }) {
  if (items.length === 0) return <p className="text-sm text-slate-500">{empty}</p>;
  const cls =
    tone === "positive"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
      : "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <span key={i} className={`text-xs font-medium px-2.5 py-1 rounded-full ${cls}`}>
          {item}
        </span>
      ))}
    </div>
  );
}
