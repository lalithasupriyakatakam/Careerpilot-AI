import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { toggleDarkMode } from "../store/uiSlice";
import { clearAuth } from "../store/authSlice";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "▦" },
  { to: "/resumes", label: "Resume Analyzer", icon: "▤" },
  { to: "/applications", label: "Application Tracker", icon: "▥" },
  { to: "/internships", label: "Internship Finder", icon: "▧" },
  { to: "/interview-prep", label: "Interview Prep", icon: "▨" },
  { to: "/coding-tracker", label: "Coding Tracker", icon: "▩" },
  { to: "/roadmap", label: "Skill Roadmap", icon: "▢" },
  { to: "/mentor", label: "AI Career Mentor", icon: "✦" },
];

export default function Layout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { darkMode } = useAppSelector((s) => s.ui);
  const { user } = useAppSelector((s) => s.auth);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  function handleLogout() {
    dispatch(clearAuth());
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <aside className="w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 flex flex-col">
        <div className="px-5 py-5 flex items-center gap-2">
          <span className="text-brand-500 font-bold text-xl">◆</span>
          <span className="font-semibold tracking-tight">CareerPilot AI</span>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                }`
              }
            >
              <span aria-hidden>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          {user?.role === "ADMIN" && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900"
                }`
              }
            >
              <span aria-hidden>⚙</span>
              Admin
            </NavLink>
          )}
        </nav>
        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 text-left"
          >
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="h-14 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="text-sm text-slate-500">{user ? `Welcome back, ${user.name}` : ""}</div>
          <button
            onClick={() => dispatch(toggleDarkMode())}
            className="rounded-lg px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
            aria-label="Toggle dark mode"
          >
            {darkMode ? "☀ Light" : "● Dark"}
          </button>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
