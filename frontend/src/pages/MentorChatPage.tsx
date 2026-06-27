import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import type { MentorMessage } from "../types";

export default function MentorChatPage() {
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadHistory() {
    const { data } = await api.get<MentorMessage[]>("/mentor/history");
    setMessages(data);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || sending) return;

    const userMessage: MentorMessage = { id: `local-${Date.now()}`, role: "user", content: input, createdAt: new Date().toISOString() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const { data } = await api.post<{ reply: string }>("/mentor/chat", { message: userMessage.content });
      setMessages((prev) => [
        ...prev,
        { id: `local-${Date.now()}-r`, role: "assistant", content: data.reply, createdAt: new Date().toISOString() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `local-${Date.now()}-e`, role: "assistant", content: "Sorry, something went wrong. Try again.", createdAt: new Date().toISOString() },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    await api.delete("/mentor/history");
    setMessages([]);
  }

  const SUGGESTIONS = ["How can I improve my resume?", "What should I learn next?", "Why am I getting rejected?"];

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold">AI Career Mentor</h1>
          <p className="text-slate-500 text-sm mt-1">Ask anything about your resume, applications, or skill gaps.</p>
        </div>
        <button onClick={handleClear} className="text-sm text-slate-500 hover:text-red-500">
          Clear conversation
        </button>
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 bg-white dark:bg-slate-900">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3">
            <span className="text-3xl text-brand-500">✦</span>
            <p className="text-slate-500 text-sm max-w-sm">
              I know your resume score, applications, and skill gaps — ask me anything about your job search.
            </p>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="text-xs rounded-full border border-slate-300 dark:border-slate-700 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "bg-brand-600 text-white" : "bg-slate-100 dark:bg-slate-800"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {sending && <div className="text-sm text-slate-400">Mentor is thinking…</div>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your career mentor anything…"
          className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="rounded-lg bg-brand-600 text-white px-5 py-2.5 text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </div>
  );
}
