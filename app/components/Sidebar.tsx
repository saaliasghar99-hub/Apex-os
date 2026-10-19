"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function Sidebar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      router.replace("/login");
    }
  }

  const links = [
  { href: "/", label: "🏠 Dashboard" },
  { href: "/markets", label: "📊 Markets" },
  { href: "/news", label: "📰 News" },
  { href: "/journal", label: "📒 Journal" },
  { href: "/risk-manager", label: "🛡️ Risk Manager" },
  { href: "/chat", label: "💬 Group Chat" },
  { href: "/analytics", label: "🤖 AI Analytics" },
  { href: "/profile", label: "👤 Profile" },
];

  return (
    <>
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[100] flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-xl text-white shadow-lg md:hidden"
      >
        ☰
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-[95]
          flex min-h-screen w-64 flex-col
          border-r border-zinc-800 bg-zinc-900 p-6
          transition-transform duration-300
          md:static md:z-auto md:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="absolute right-5 top-5 text-xl text-zinc-400 hover:text-white md:hidden"
        >
          ✕
        </button>

        {/* Logo */}
        <h1 className="mb-10 text-3xl font-bold text-yellow-400">
          ▲ APEX OS
        </h1>

        {/* Navigation */}
        <nav className="space-y-3">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block w-full rounded-lg p-3 text-left transition hover:bg-zinc-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="mt-auto pt-10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg p-3 text-left text-red-400 transition hover:bg-zinc-800"
          >
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  );
}