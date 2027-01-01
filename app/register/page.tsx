"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8) {
      setError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, displayName }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        setError(data.error || "ثبت‌نام انجام نشد.");
        return;
      }
      setSuccess(data.message || "حساب ساخته شد. ایمیل خود را بررسی کنید.");
      setUsername("");
      setEmail("");
      setPassword("");
      setDisplayName("");
    } catch (error) {
      console.error("Registration error:", error);
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl font-bold text-yellow-400">▲ APEX OS</div>
          <h1 className="text-2xl font-semibold">Create your account</h1>
          <p className="mt-2 text-zinc-400">Join the APEX trading community</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Display Name</label>
            <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="username" minLength={3} maxLength={32} required className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          <div>
            <label className="mb-2 block text-sm text-zinc-400">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 outline-none focus:border-yellow-500" />
          </div>
          {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</div>}
          {success && <div role="status" className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">{success}</div>}
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-yellow-500 py-3 font-semibold text-black transition hover:bg-yellow-400 disabled:opacity-50">
            {loading ? "Creating account..." : "Create Account"}
          </button>
          <div className="pt-2 text-center text-sm text-zinc-400">
            Already have an account? <Link href="/login" className="text-yellow-400 hover:text-yellow-300">Login</Link>
          </div>
        </form>
      </div>
    </main>
  );
}