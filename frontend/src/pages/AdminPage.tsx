import { useEffect, useState } from "react";
import { api } from "../services/api";
import Card from "../components/Card";

interface PlatformAnalytics {
  userCount: number;
  applicationCount: number;
  internshipCount: number;
  resumeCount: number;
}
interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "STUDENT" | "ADMIN";
  isEmailVerified: boolean;
}
interface Report {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
}

const TABS = ["Internships", "Users", "Reports", "Analytics"] as const;
type Tab = (typeof TABS)[number];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>("Analytics");
  const [analytics, setAnalytics] = useState<PlatformAnalytics | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [internshipForm, setInternshipForm] = useState({
    title: "",
    company: "",
    location: "",
    workMode: "REMOTE",
    skills: "",
    description: "",
    applyUrl: "",
  });

  useEffect(() => {
    if (tab === "Analytics") api.get("/admin/analytics").then((r) => setAnalytics(r.data));
    if (tab === "Users") api.get("/admin/users").then((r) => setUsers(r.data.users));
    if (tab === "Reports") api.get("/admin/reports").then((r) => setReports(r.data));
  }, [tab]);

  async function addInternship(e: React.FormEvent) {
    e.preventDefault();
    await api.post("/admin/internships", {
      ...internshipForm,
      skills: internshipForm.skills.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setInternshipForm({ title: "", company: "", location: "", workMode: "REMOTE", skills: "", description: "", applyUrl: "" });
  }

  async function setRole(id: string, role: "STUDENT" | "ADMIN") {
    await api.patch(`/admin/users/${id}/role`, { role });
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
  }

  async function resolveReport(id: string, status: "reviewed" | "dismissed") {
    await api.patch(`/admin/reports/${id}`, { status });
    setReports((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 ${
              tab === t ? "border-brand-600 text-brand-600" : "border-transparent text-slate-500"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Analytics" && analytics && (
        <div className="grid grid-cols-4 gap-4">
          <Card title="Total users"><div className="text-3xl font-semibold">{analytics.userCount}</div></Card>
          <Card title="Applications logged"><div className="text-3xl font-semibold">{analytics.applicationCount}</div></Card>
          <Card title="Active internships"><div className="text-3xl font-semibold">{analytics.internshipCount}</div></Card>
          <Card title="Resumes analyzed"><div className="text-3xl font-semibold">{analytics.resumeCount}</div></Card>
        </div>
      )}

      {tab === "Internships" && (
        <form onSubmit={addInternship} className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <input required placeholder="Title" value={internshipForm.title} onChange={(e) => setInternshipForm({ ...internshipForm, title: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <input required placeholder="Company" value={internshipForm.company} onChange={(e) => setInternshipForm({ ...internshipForm, company: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <input required placeholder="Location" value={internshipForm.location} onChange={(e) => setInternshipForm({ ...internshipForm, location: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <select value={internshipForm.workMode} onChange={(e) => setInternshipForm({ ...internshipForm, workMode: e.target.value })} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm">
            <option value="REMOTE">Remote</option>
            <option value="HYBRID">Hybrid</option>
            <option value="ONSITE">Onsite</option>
          </select>
          <input placeholder="Skills (comma-separated)" value={internshipForm.skills} onChange={(e) => setInternshipForm({ ...internshipForm, skills: e.target.value })} className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <input required placeholder="Apply URL" value={internshipForm.applyUrl} onChange={(e) => setInternshipForm({ ...internshipForm, applyUrl: e.target.value })} className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" />
          <textarea required placeholder="Description" value={internshipForm.description} onChange={(e) => setInternshipForm({ ...internshipForm, description: e.target.value })} className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm" rows={3} />
          <button type="submit" className="col-span-2 rounded-lg bg-brand-600 text-white py-2 text-sm font-medium hover:bg-brand-700">
            Add internship
          </button>
        </form>
      )}

      {tab === "Users" && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {users.map((u) => (
            <div key={u.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <div className="text-sm font-medium">{u.name}</div>
                <div className="text-xs text-slate-500">{u.email}</div>
              </div>
              <select
                value={u.role}
                onChange={(e) => setRole(u.id, e.target.value as "STUDENT" | "ADMIN")}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1 text-sm"
              >
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {tab === "Reports" && (
        <div className="space-y-2">
          {reports.length === 0 && <p className="text-sm text-slate-500">No open reports.</p>}
          {reports.map((r) => (
            <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">{r.targetType} · {r.targetId}</div>
                <div className="text-xs text-slate-500">{r.reason}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => resolveReport(r.id, "reviewed")} className="text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5">Mark reviewed</button>
                <button onClick={() => resolveReport(r.id, "dismissed")} className="text-sm rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5">Dismiss</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
