import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { api } from "../services/api";
import Card from "../components/Card";
import type { DashboardStats } from "../types";

const STAGE_COLORS: Record<string, string> = {
  APPLIED: "#94a3b8",
  ASSESSMENT: "#60a5fa",
  INTERVIEW: "#fbbf24",
  OFFER: "#34d399",
  REJECTED: "#f87171",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    api.get<DashboardStats>("/analytics/dashboard").then((res) => setStats(res.data));
  }, []);

  if (!stats) return <p className="text-slate-500 text-sm">Loading your dashboard…</p>;

  const stageData = Object.entries(stats.stageBreakdown).map(([stage, count]) => ({ stage, count }));
  const pieData = stageData.filter((d) => d.count > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Analytics Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Your job search, at a glance.</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <Stat label="Applications sent" value={stats.applicationsSent} />
        <Stat label="OA success rate" value={`${stats.oaSuccessRate}%`} />
        <Stat label="Interview rate" value={`${stats.interviewRate}%`} />
        <Stat label="Offer rate" value={`${stats.offerRate}%`} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card title="Pipeline by stage">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stageData}>
              <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {stageData.map((entry) => (
                  <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Stage distribution">
          {pieData.length === 0 ? (
            <p className="text-sm text-slate-500">No applications logged yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="count" nameKey="stage" innerRadius={50} outerRadius={80}>
                  {pieData.map((entry) => (
                    <Cell key={entry.stage} fill={STAGE_COLORS[entry.stage]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card title="Resume">
          <div className="text-3xl font-semibold">{stats.latestAtsScore ?? "—"}</div>
          <div className="text-xs text-slate-500 mt-1">Latest ATS score · {stats.resumeViews} total views</div>
        </Card>
        <Card title="Coding">
          <div className="text-3xl font-semibold">{stats.problemsSolved}</div>
          <div className="text-xs text-slate-500 mt-1">Problems solved · {stats.codingStreak} day streak</div>
        </Card>
        <Card title="Skill roadmaps">
          {stats.skillsProgress.length === 0 ? (
            <p className="text-sm text-slate-500">No roadmap started yet.</p>
          ) : (
            <div className="space-y-2">
              {stats.skillsProgress.map((s) => (
                <div key={s.targetRole}>
                  <div className="flex justify-between text-xs mb-1">
                    <span>{s.targetRole}</span>
                    <span>{s.progressPercent}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800">
                    <div className="h-1.5 rounded-full bg-brand-500" style={{ width: `${s.progressPercent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{label}</div>
    </Card>
  );
}
