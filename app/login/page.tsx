"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [emailForResend, setEmailForResend] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showResend, setShowResend] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setShowResend(false);
    try {
      setLoading(true);
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as { error?: string; code?: string };
      if (!response.ok) {
        setError(data.error || "ورود انجام نشد.");
        if (data.code === "EMAIL_NOT_VERIFIED") setShowResend(true);
        return;
      }
      window.location.assign("/");
    } catch (error) {
      console.error("Login error:", error);
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  async function resendVerification() {
    setError("");
    setSuccess("");
    try {
      setResending(true);
      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailForResend }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        setError(data.error || "ارسال مجدد انجام نشد.");
        return;
      }
      setSuccess(data.message || "در صورت نیاز، لینک ارسال می‌شود.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl font-bold text-yellow-400">▲ APEX OS</div>
          <h1 className="text-2xl font-semibold">Welcome back</h1>
          <p className="mt-2 text-zinc-400">Login to your APEX account</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" required className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}
          {success && <div role="status" className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">{success}</div>}
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-yellow-500 py-3 font-semibold text-black transition hover:bg-yellow-400 disabled:opacity-50">
            {loading ? "Logging in..." : "Login"}
          </button>
          {showResend && (
            <div className="space-y-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-3">
              <p className="text-sm text-zinc-300">برای دریافت لینک جدید، ایمیل حساب را وارد کنید.</p>
              <input type="email" value={emailForResend} onChange={(e) => setEmailForResend(e.target.value)} placeholder="you@example.com" required className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none focus:border-yellow-500" />
              <button type="button" onClick={resendVerification} disabled={resending || !emailForResend} className="w-full rounded-lg border border-yellow-500 px-3 py-2 text-sm text-yellow-400 disabled:opacity-50">
                {resending ? "Sending..." : "Resend verification email"}
              </button>
            </div>
          )}
          <div className="pt-2 text-center text-sm text-zinc-400">
            Don't have an account? <Link href="/register" className="text-yellow-400 hover:text-yellow-300">Create account</Link>
          </div>
        </form>
      </div>
    </main>
  );
}