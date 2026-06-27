import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../services/api";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    const token = params.get("token");
    if (!token) return setStatus("error");
    api
      .post("/auth/verify-email", { token })
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [params]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
        {status === "loading" && <p className="text-sm text-slate-500">Verifying your email…</p>}
        {status === "success" && <p className="text-sm text-emerald-600">Your email has been verified! You're all set.</p>}
        {status === "error" && <p className="text-sm text-red-600">This verification link is invalid or has expired.</p>}
        <Link to="/login" className="block text-sm text-brand-600 hover:underline mt-4">
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
