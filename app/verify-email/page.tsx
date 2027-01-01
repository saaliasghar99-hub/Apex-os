"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("در حال بررسی لینک تأیید...");

  useEffect(() => {
    let active = true;
    async function verify() {
      if (!token) {
        setStatus("error");
        setMessage("لینک تأیید ناقص است.");
        return;
      }
      try {
        const response = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = (await response.json()) as { message?: string; error?: string };
        if (!active) return;
        setStatus(response.ok ? "success" : "error");
        setMessage(data.message || data.error || "بررسی لینک انجام نشد.");
      } catch {
        if (!active) return;
        setStatus("error");
        setMessage("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
      }
    }
    void verify();
    return () => { active = false; };
  }, [token]);

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <section className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
        <div className="mb-4 text-3xl font-bold text-yellow-400">▲ APEX OS</div>
        <h1 className="mb-3 text-2xl font-semibold">Email verification</h1>
        <p className={status === "error" ? "text-red-400" : status === "success" ? "text-green-400" : "text-zinc-300"}>
          {message}
        </p>
        {status !== "loading" && (
          <Link href="/login" className="mt-6 inline-block rounded-lg bg-yellow-500 px-6 py-3 font-semibold text-black hover:bg-yellow-400">
            Go to login
          </Link>
        )}
      </section>
    </main>
  );
}