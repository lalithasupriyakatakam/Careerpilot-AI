import { useEffect, useState } from "react";
import { api } from "../services/api";

interface RoadmapStep {
  skill: string;
  status: "not_started" | "in_progress" | "done";
  order: number;
}
interface Roadmap {
  id: string;
  targetRole: string;
  steps: RoadmapStep[];
}

export default function SkillRoadmapPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [targetRole, setTargetRole] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const { data } = await api.get<Roadmap[]>("/roadmaps");
    setRoadmaps(data);
  }

  async function createRoadmap(e: React.FormEvent) {
    e.preventDefault();
    if (!targetRole.trim()) return;
    setCreating(true);
    try {
      await api.post("/roadmaps", { targetRole });
      setTargetRole("");
      load();
    } finally {
      setCreating(false);
    }
  }

  async function cycleStatus(roadmapId: string, step: RoadmapStep) {
    const next: RoadmapStep["status"] =
      step.status === "not_started" ? "in_progress" : step.status === "in_progress" ? "done" : "not_started";
    await api.patch(`/roadmaps/${roadmapId}/step`, { skill: step.skill, status: next });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Skill Roadmap</h1>
        <p className="text-slate-500 text-sm mt-1">Pick a target role and track your progress, step by step.</p>
      </div>

      <form onSubmit={createRoadmap} className="flex gap-3">
        <input
          placeholder="Target role (e.g. Backend Engineer)"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={creating}
          className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
        >
          {creating ? "Generating…" : "Generate roadmap"}
        </button>
      </form>

      <div className="space-y-4">
        {roadmaps.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <h3 className="font-medium mb-3">{r.targetRole}</h3>
            <div className="flex flex-col gap-2">
              {[...r.steps].sort((a, b) => a.order - b.order).map((step) => (
                <button
                  key={step.skill}
                  onClick={() => cycleStatus(r.id, step)}
                  className="flex items-center gap-3 text-left rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <StatusDot status={step.status} />
                  <span
                    className={`text-sm ${step.status === "done" ? "line-through text-slate-400" : ""}`}
                  >
                    {step.skill}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
        {roadmaps.length === 0 && (
          <p className="text-sm text-slate-500">No roadmaps yet. Enter a target role above to generate one.</p>
        )}
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: RoadmapStep["status"] }) {
  const cls =
    status === "done"
      ? "bg-emerald-500"
      : status === "in_progress"
      ? "bg-amber-500"
      : "bg-slate-300 dark:bg-slate-700";
  return <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cls}`} />;
}
