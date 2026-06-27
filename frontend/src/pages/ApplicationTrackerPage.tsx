import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { Application, ApplicationStage, KanbanBoard } from "../types";

const STAGES: { key: ApplicationStage; label: string; color: string }[] = [
  { key: "APPLIED", label: "Applied", color: "border-slate-400" },
  { key: "ASSESSMENT", label: "Assessment", color: "border-blue-400" },
  { key: "INTERVIEW", label: "Interview", color: "border-amber-400" },
  { key: "OFFER", label: "Offer", color: "border-emerald-400" },
  { key: "REJECTED", label: "Rejected", color: "border-red-400" },
];

const EMPTY_BOARD: KanbanBoard = { APPLIED: [], ASSESSMENT: [], INTERVIEW: [], OFFER: [], REJECTED: [] };

export default function ApplicationTrackerPage() {
  const [board, setBoard] = useState<KanbanBoard>(EMPTY_BOARD);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ companyName: "", roleTitle: "", notes: "" });
  const [draggedId, setDraggedId] = useState<string | null>(null);

  useEffect(() => {
    loadBoard();
  }, []);

  async function loadBoard() {
    const { data } = await api.get<KanbanBoard>("/applications/board");
    setBoard(data);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/applications", form);
    setForm({ companyName: "", roleTitle: "", notes: "" });
    setShowForm(false);
    loadBoard();
  }

  async function handleDrop(stage: ApplicationStage) {
    if (!draggedId) return;
    await api.patch(`/applications/${draggedId}/stage`, { stage });
    setDraggedId(null);
    loadBoard();
  }

  async function handleDelete(id: string) {
    await api.delete(`/applications/${id}`);
    loadBoard();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Application Tracker</h1>
          <p className="text-slate-500 text-sm mt-1">Drag cards across stages as your applications progress.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700"
        >
          + Add application
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 grid grid-cols-4 gap-3 items-end">
          <input
            required
            placeholder="Company"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            className="col-span-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <input
            required
            placeholder="Role title"
            value={form.roleTitle}
            onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
            className="col-span-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <input
            placeholder="Notes (optional)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="col-span-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
          />
          <div className="col-span-1 flex gap-2">
            <button type="submit" className="rounded-lg bg-brand-600 text-white px-3 py-2 text-sm font-medium hover:bg-brand-700">
              Save
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg px-3 py-2 text-sm border border-slate-300 dark:border-slate-700">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-5 gap-4">
        {STAGES.map((stage) => (
          <div
            key={stage.key}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(stage.key)}
            className="rounded-xl bg-slate-100 dark:bg-slate-900/60 p-3 min-h-[400px]"
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-sm font-semibold">{stage.label}</span>
              <span className="text-xs text-slate-500 bg-white dark:bg-slate-800 rounded-full px-2 py-0.5">
                {board[stage.key]?.length ?? 0}
              </span>
            </div>
            <div className="space-y-2">
              {(board[stage.key] ?? []).map((app: Application) => (
                <div
                  key={app.id}
                  draggable
                  onDragStart={() => setDraggedId(app.id)}
                  className={`rounded-lg bg-white dark:bg-slate-800 border-l-4 ${stage.color} p-3 cursor-grab shadow-sm group`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-medium text-sm">{app.companyName}</div>
                      <div className="text-xs text-slate-500">{app.roleTitle}</div>
                    </div>
                    <button
                      onClick={() => handleDelete(app.id)}
                      className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 text-xs"
                      aria-label="Delete application"
                    >
                      ✕
                    </button>
                  </div>
                  {app.notes && <p className="text-xs text-slate-500 mt-2">{app.notes}</p>}
                  <div className="text-xs text-slate-400 mt-2">{new Date(app.updatedAt).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
