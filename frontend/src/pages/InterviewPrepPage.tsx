import { useState } from "react";
import { api } from "../services/api";

type Category = "DSA" | "SQL" | "SYSTEM_DESIGN" | "BEHAVIORAL";
const CATEGORIES: { key: Category; label: string }[] = [
  { key: "DSA", label: "DSA" },
  { key: "SQL", label: "SQL" },
  { key: "SYSTEM_DESIGN", label: "System Design" },
  { key: "BEHAVIORAL", label: "Behavioral" },
];

interface Turn {
  role: "interviewer" | "candidate";
  content: string;
}

export default function InterviewPrepPage() {
  const [category, setCategory] = useState<Category>("DSA");
  const [transcript, setTranscript] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);

  async function startInterview(cat: Category) {
    setCategory(cat);
    setActive(true);
    setTranscript([]);
    setLoading(true);
    const { data } = await api.post("/interview/mock/turn", { category: cat, transcript: [] });
    setTranscript([{ role: "interviewer", content: data.reply }]);
    setLoading(false);
  }

  async function sendAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    const next: Turn[] = [...transcript, { role: "candidate", content: input }];
    setTranscript(next);
    setInput("");
    setLoading(true);
    const { data } = await api.post("/interview/mock/turn", { category, transcript: next });
    setTranscript([...next, { role: "interviewer", content: data.reply }]);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Interview Preparation</h1>
        <p className="text-slate-500 text-sm mt-1">Practice with an AI mock interviewer across categories.</p>
      </div>

      <div className="flex gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            onClick={() => startInterview(c.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium border ${
              category === c.key && active
                ? "bg-brand-600 text-white border-brand-600"
                : "border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {active ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {transcript.map((t, i) => (
              <div key={i} className={`flex ${t.role === "candidate" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                    t.role === "candidate" ? "bg-brand-600 text-white" : "bg-slate-100 dark:bg-slate-800"
                  }`}
                >
                  {t.content}
                </div>
              </div>
            ))}
            {loading && <p className="text-sm text-slate-400">Interviewer is typing…</p>}
          </div>
          <form onSubmit={sendAnswer} className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer…"
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
            />
            <button type="submit" disabled={loading} className="rounded-lg bg-brand-600 text-white px-4 py-2 text-sm font-medium hover:bg-brand-700">
              Send
            </button>
          </form>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Pick a category above to start a mock interview.</p>
      )}
    </div>
  );
}
