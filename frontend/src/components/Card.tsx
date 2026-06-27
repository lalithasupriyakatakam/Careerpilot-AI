export default function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 ${className}`}>
      {title && <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">{title}</h3>}
      {children}
    </div>
  );
}
