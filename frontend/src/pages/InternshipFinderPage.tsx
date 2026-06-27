import { useEffect, useState } from "react";
import { api } from "../services/api";

interface Internship {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: "REMOTE" | "HYBRID" | "ONSITE";
  skills: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  applyUrl: string;
}

export default function InternshipFinderPage() {
  const [results, setResults] = useState<Internship[]>([]);
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState({ role: "", location: "", workMode: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    search();
    api.get("/internships/bookmarks").then((res) => {
      setBookmarked(new Set(res.data.map((b: { internshipId: string }) => b.internshipId)));
    });
  }, []);

  async function search() {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.role) params.set("role", filters.role);
    if (filters.location) params.set("location", filters.location);
    if (filters.workMode) params.set("workMode", filters.workMode);
    const { data } = await api.get(`/internships?${params.toString()}`);
    setResults(data.items);
    setLoading(false);
  }

  async function toggleBookmark(id: string) {
    if (bookmarked.has(id)) {
      await api.delete(`/internships/${id}/bookmark`);
      setBookmarked((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } else {
      await api.post(`/internships/${id}/bookmark`);
      setBookmarked((prev) => new Set(prev).add(id));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Internship Finder</h1>
        <p className="text-slate-500 text-sm mt-1">Search by role, location, and work mode.</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
        className="flex gap-3"
      >
        <input
          placeholder="Role (e.g. Software Engineer)"
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        <input
          placeholder="Location"
          value={filters.location}
          onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        />
        <select
          value={filters.workMode}
          onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Any work mode</option>
          <option value="REMOTE">Remote</option>
          <option value="HYBRID">Hybrid</option>
          <option value="ONSITE">Onsite</option>
        </select>
        <button type="submit" className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700">
          Search
        </button>
      </form>

      {loading && <p className="text-sm text-slate-500">Searching…</p>}

      <div className="space-y-3">
        {!loading && results.length === 0 && (
          <p className="text-sm text-slate-500">No internships match those filters yet. Try widening your search.</p>
        )}
        {results.map((r) => (
          <div key={r.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-start justify-between">
            <div>
              <div className="font-medium">{r.title}</div>
              <div className="text-sm text-slate-500">
                {r.company} · {r.location} · {r.workMode}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {r.skills.map((s) => (
                  <span key={s} className="text-xs bg-slate-100 dark:bg-slate-800 rounded-full px-2 py-0.5">
                    {s}
                  </span>
                ))}
              </div>
              {r.salaryMin && (
                <div className="text-xs text-slate-500 mt-2">
                  ${r.salaryMin.toLocaleString()}
                  {r.salaryMax ? ` – $${r.salaryMax.toLocaleString()}` : "+"}
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <button onClick={() => toggleBookmark(r.id)} className="text-xl" aria-label="Bookmark">
                {bookmarked.has(r.id) ? "★" : "☆"}
              </button>
              <a
                href={r.applyUrl}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-brand-600 hover:underline whitespace-nowrap"
              >
                Apply →
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
