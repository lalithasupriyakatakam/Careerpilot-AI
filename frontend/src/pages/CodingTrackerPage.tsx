import { useEffect, useState } from "react";
import { api } from "../services/api";
import Card from "../components/Card";

interface CodingStats {
  leetcodeHandle: string | null;
  githubHandle: string | null;
  problemsSolved: number;
  currentStreak: number;
  longestStreak: number;
  heatmap: Record<string, number> | null;
  lastSyncedAt: string | null;
}

export default function CodingTrackerPage() {
  const [stats, setStats] = useState<CodingStats | null>(null);
  const [handles, setHandles] = useState({ leetcodeHandle: "", githubHandle: "" });
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      const { data } = await api.get<CodingStats>("/coding/stats");
      setStats(data);
      setHandles({ leetcodeHandle: data?.leetcodeHandle ?? "", githubHandle: data?.githubHandle ?? "" });
    } catch {
      setStats(null);
    }
  }

  async function saveHandles(e: React.FormEvent) {
    e.preventDefault();
    const { data } = await api.put("/coding/handles", handles);
    setStats(data);
  }

  async function sync() {
    setSyncing(true);
    try {
      const { data } = await api.post<CodingStats>("/coding/sync");
      setStats(data);
    } finally {
      setSyncing(false);
    }
  }

  const heatmapEntries = Object.entries(stats?.heatmap ?? {}).slice(-30);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Coding Tracker</h1>
        <p className="text-slate-500 text-sm mt-1">Sync your LeetCode and GitHub activity.</p>
      </div>

      <form onSubmit={saveHandles} className="flex gap-3">
        <input
          placeholder="LeetCode username"
          value={handles.leetcodeHandle}
          onChange={(e) => setHandles({ ...handles, leetcodeHandle: e.target.value })}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        <input
          placeholder="GitHub username"
          value={handles.githubHandle}
          onChange={(e) => setHandles({ ...handles, githubHandle: e.target.value })}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded-lg px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-700">
          Save handles
        </button>
        <button
          type="button"
          onClick={sync}
          disabled={syncing}
          className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
        >
          {syncing ? "Syncing…" : "Sync now"}
        </button>
      </form>

      <div className="grid grid-cols-3 gap-4">
        <Card title="Problems solved">
          <div className="text-3xl font-semibold">{stats?.problemsSolved ?? 0}</div>
        </Card>
        <Card title="Current streak">
          <div className="text-3xl font-semibold">{stats?.currentStreak ?? 0} days</div>
        </Card>
        <Card title="Longest streak">
          <div className="text-3xl font-semibold">{stats?.longestStreak ?? 0} days</div>
        </Card>
      </div>

      <Card title="Activity heatmap (last 30 synced days)">
        {heatmapEntries.length === 0 ? (
          <p className="text-sm text-slate-500">No activity synced yet. Save your handles and hit "Sync now".</p>
        ) : (
          <div className="flex flex-wrap gap-1">
            {heatmapEntries.map(([date, count]) => (
              <div
                key={date}
                title={`${date}: ${count} contributions`}
                className="w-4 h-4 rounded-sm"
                style={{ backgroundColor: count > 0 ? `rgba(79,109,245,${Math.min(0.25 + count * 0.15, 1)})` : "#e2e8f0" }}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
